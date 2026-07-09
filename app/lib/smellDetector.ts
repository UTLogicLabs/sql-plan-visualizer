import type { Dialect, PlanNode } from "~/lib/parsers/types";
import { walkPlanTree } from "~/lib/parsers/types";
import { computeMismatch } from "~/lib/colorScale";

export type Severity = "info" | "warning" | "danger";

export interface Finding {
  id: string;
  ruleId: string;
  severity: Severity;
  affectedNodeId: string;
  message: string;
  suggestion?: string;
}

export const SEQ_SCAN_ROW_THRESHOLD = 10_000;
export const NESTED_LOOP_ROW_THRESHOLD = 1_000;
export const MISMATCH_FACTOR_THRESHOLD = 10;

function extractFilterColumn(filter: string | undefined): string | undefined {
  if (!filter) return undefined;
  const match = filter.match(/(\w+)\s*[=<>]/);
  return match?.[1];
}

function seqScanLargeTable(node: PlanNode): Finding[] {
  if (node.operation !== "Seq Scan") return [];
  const rows = node.actualRows ?? node.estimatedRows ?? 0;
  if (rows <= SEQ_SCAN_ROW_THRESHOLD) return [];

  const relation = node.relationName ?? "this table";
  const findings: Finding[] = [
    {
      id: `seq-scan-large-table:${node.id}`,
      ruleId: "seq-scan-large-table",
      severity: "warning",
      affectedNodeId: node.id,
      message: `Sequential scan on \`${relation}\` examined ${rows.toLocaleString()} rows.`,
    },
  ];

  const column = extractFilterColumn(node.filter);
  if (column) {
    findings.push({
      id: `missing-index-candidate:${node.id}`,
      ruleId: "missing-index-candidate",
      severity: "warning",
      affectedNodeId: node.id,
      message: `\`${relation}\` is filtered by \`${column}\` with no index in use.`,
      suggestion: `Consider an index on ${relation}(${column}).`,
    });
  }

  return findings;
}

function nestedLoopHighRows(node: PlanNode): Finding[] {
  if (node.operation !== "Nested Loop" || node.children.length < 2) return [];
  const inner = node.children[1];
  const innerRows = inner.actualRows ?? inner.estimatedRows ?? 0;
  if (innerRows <= NESTED_LOOP_ROW_THRESHOLD || !inner.actualLoops || inner.actualLoops <= 1) return [];

  return [
    {
      id: `nested-loop-high-rows:${node.id}`,
      ruleId: "nested-loop-high-rows",
      severity: "warning",
      affectedNodeId: node.id,
      message: `Nested loop re-executes \`${inner.operation}\` on \`${
        inner.relationName ?? "its inner side"
      }\` for every one of ${inner.actualLoops} outer rows.`,
      suggestion: "Consider a hash or merge join, or an index to make the inner side cheaper.",
    },
  ];
}

function sortSpill(node: PlanNode): Finding[] {
  const sortMethod = node.extra["Sort Method"];
  if (!sortMethod || !/external/i.test(sortMethod)) return [];

  return [
    {
      id: `sort-spill:${node.id}`,
      ruleId: "sort-spill",
      severity: "danger",
      affectedNodeId: node.id,
      message: `Sort spilled to disk (${sortMethod.trim()}).`,
      suggestion: "Consider increasing work_mem or reducing the number of sorted rows.",
    },
  ];
}

function rowEstimateMismatch(node: PlanNode): Finding[] {
  const info = computeMismatch(node);
  if (!info || info.factor < MISMATCH_FACTOR_THRESHOLD) return [];

  return [
    {
      id: `row-estimate-mismatch:${node.id}`,
      ruleId: "row-estimate-mismatch",
      severity: "danger",
      affectedNodeId: node.id,
      message: `Planner estimated ${node.estimatedRows?.toLocaleString()} rows but got ${node.actualRows?.toLocaleString()} (${info.factor.toFixed(
        1
      )}x off).`,
      suggestion: `Statistics may be stale; consider ANALYZE ${node.relationName ?? "the underlying table"}.`,
    },
  ];
}

function sqliteScanNoIndex(node: PlanNode): Finding[] {
  if (node.operation !== "SCAN") return [];

  return [
    {
      id: `sqlite-scan-no-index:${node.id}`,
      ruleId: "sqlite-scan-no-index",
      severity: "info",
      affectedNodeId: node.id,
      message: `Possible smell: full table scan on \`${node.relationName ?? "this table"}\` with no index used.`,
      suggestion: "If this table is large, consider adding an index for the query's filter column.",
    },
  ];
}

const SEVERITY_ORDER: Record<Severity, number> = { danger: 0, warning: 1, info: 2 };

export function detectSmells(root: PlanNode, dialect: Dialect, hasActualStats: boolean): Finding[] {
  const findings: Finding[] = [];

  walkPlanTree(root, (node) => {
    if (dialect === "postgres") {
      findings.push(...seqScanLargeTable(node));
      findings.push(...nestedLoopHighRows(node));
      findings.push(...sortSpill(node));
      if (hasActualStats) findings.push(...rowEstimateMismatch(node));
    } else {
      findings.push(...sqliteScanNoIndex(node));
    }
  });

  return findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}
