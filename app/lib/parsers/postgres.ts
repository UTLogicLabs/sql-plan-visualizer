import type { ParseResult, PlanNode } from "./types";
import { PlanParseError } from "./types";

const NODE_HEADER_RE =
  /^(?<op>[A-Za-z][\w ]*?)(?:\s+using\s+(?<index>\S+))?(?:\s+on\s+(?<relation>\S+))?\s*\(cost=(?<cs>[\d.]+)\.\.(?<ct>[\d.]+)\s+rows=(?<rows>\d+)\s+width=(?<width>\d+)\)(?:\s*\(actual time=(?<as>[\d.]+)\.\.(?<at>[\d.]+)\s+rows=(?<arows>\d+)\s+loops=(?<loops>\d+)\))?\s*$/;

const PLANNING_TIME_RE = /^Planning Time:\s*([\d.]+)\s*ms$/i;
const EXECUTION_TIME_RE = /^Execution Time:\s*([\d.]+)\s*ms$/i;

const KNOWN_DETAIL_PREFIXES = [
  "Filter",
  "Index Cond",
  "Recheck Cond",
  "Join Filter",
  "Hash Cond",
  "Merge Cond",
  "Buffers",
  "Sort Key",
  "Sort Method",
  "Planning",
  "Execution",
  "I/O Timings",
  "JIT",
];

interface StackFrame {
  column: number;
  node: PlanNode;
}

function makeNode(rawText: string): PlanNode {
  return { id: "", operation: "", extra: {}, rawText, children: [] };
}

export function parsePostgresPlan(text: string): ParseResult {
  const allLines = text.split(/\r?\n/);
  let planningTimeMs: number | undefined;
  let executionTimeMs: number | undefined;
  const warnings: string[] = [];
  const lines: string[] = [];

  for (const line of allLines) {
    const trimmed = line.trim();
    if (trimmed === "") continue;
    const planningMatch = trimmed.match(PLANNING_TIME_RE);
    if (planningMatch) {
      planningTimeMs = parseFloat(planningMatch[1]);
      continue;
    }
    const executionMatch = trimmed.match(EXECUTION_TIME_RE);
    if (executionMatch) {
      executionTimeMs = parseFloat(executionMatch[1]);
      continue;
    }
    lines.push(line);
  }

  let root: PlanNode | null = null;
  const stack: StackFrame[] = [];
  let hasActualStats = false;
  let nodeCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const arrowIndex = line.indexOf("->");
    const firstNonSpace = line.search(/\S/);
    const column = arrowIndex >= 0 ? arrowIndex : firstNonSpace;
    const content = (arrowIndex >= 0 ? line.slice(arrowIndex + 2) : line).trim();

    const headerMatch = content.match(NODE_HEADER_RE);

    if (headerMatch) {
      const groups = headerMatch.groups!;
      const node = makeNode(line);
      node.operation = groups.op.trim();
      if (groups.relation) node.relationName = groups.relation;
      if (groups.index) node.indexName = groups.index;
      node.estimatedCost = { startup: parseFloat(groups.cs), total: parseFloat(groups.ct) };
      node.estimatedRows = parseInt(groups.rows, 10);
      node.estimatedWidth = parseInt(groups.width, 10);
      if (groups.arows !== undefined) {
        hasActualStats = true;
        node.actualTimeMs = { startup: parseFloat(groups.as), total: parseFloat(groups.at) };
        node.actualRows = parseInt(groups.arows, 10);
        node.actualLoops = parseInt(groups.loops, 10);
      }
      nodeCount++;
      node.id = `n${nodeCount}`;

      while (stack.length > 0 && stack[stack.length - 1].column >= column) {
        stack.pop();
      }

      if (stack.length === 0) {
        if (root !== null) {
          warnings.push(`Line ${i + 1}: multiple root nodes found, ignoring "${line.trim()}"`);
          continue;
        }
        root = node;
      } else {
        stack[stack.length - 1].node.children.push(node);
      }
      stack.push({ column, node });
      continue;
    }

    // Detail/continuation line: attach to the current top-of-stack node.
    const top = stack[stack.length - 1];
    if (!top) {
      warnings.push(`Line ${i + 1}: unrecognized line before any plan node: "${line.trim()}"`);
      continue;
    }

    const colonIndex = content.indexOf(":");
    const looksLikeDetail =
      colonIndex > 0 || KNOWN_DETAIL_PREFIXES.some((prefix) => content.startsWith(prefix));

    if (!looksLikeDetail) {
      warnings.push(`Line ${i + 1}: unrecognized line, skipped: "${line.trim()}"`);
      continue;
    }

    if (colonIndex > 0) {
      const key = content.slice(0, colonIndex).trim();
      const value = content.slice(colonIndex + 1).trim();
      if (/^(Filter|Index Cond|Recheck Cond|Join Filter|Hash Cond|Merge Cond)$/.test(key)) {
        top.node.filter = top.node.filter ? `${top.node.filter}; ${value}` : value;
      }
      top.node.extra[key] = value;
    } else {
      top.node.extra[content] = "";
    }
  }

  if (root === null) {
    throw new PlanParseError("No recognizable Postgres plan lines found");
  }

  return {
    root,
    dialect: "postgres",
    planningTimeMs,
    executionTimeMs,
    hasActualStats,
    warnings,
  };
}
