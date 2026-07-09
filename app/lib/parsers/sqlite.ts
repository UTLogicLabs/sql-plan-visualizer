import type { ParseResult, PlanNode } from "./types";
import { PlanParseError } from "./types";

const PREFIX_RE = /^((?:\|\s{2}|\s{3})*)(\|--|`--)\s*/;

const NODE_HEADER_RE =
  /^(?<op>SCAN|SEARCH|USE TEMP B-TREE|MATERIALIZE|CO-ROUTINE|COMPOUND QUERY|LEFT-MOST SUBQUERY|UNION ALL|UNION|EXCEPT|INTERSECT|SUBQUERY)\b(?:\s+TABLE)?(?:\s+(?<relation>[\w."]+))?(?:\s+USING\s+(?<index>.+?))?(?:\s+\((?<cond>.+)\))?\s*$/i;

interface StackFrame {
  depth: number;
  node: PlanNode;
}

function makeNode(rawText: string): PlanNode {
  return { id: "", operation: "", extra: {}, rawText, children: [] };
}

export function parseSqlitePlan(text: string): ParseResult {
  const allLines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+$/, ""))
    .filter((line) => line.trim() !== "" && line.trim().toUpperCase() !== "QUERY PLAN");

  const root: PlanNode = { ...makeNode(""), id: "n0", operation: "QUERY PLAN" };
  const stack: StackFrame[] = [{ depth: -1, node: root }];
  const warnings: string[] = [];
  let nodeCount = 0;

  for (let i = 0; i < allLines.length; i++) {
    const line = allLines[i];
    const prefixMatch = line.match(PREFIX_RE);

    if (!prefixMatch) {
      warnings.push(`Line ${i + 1}: unrecognized line, skipped: "${line.trim()}"`);
      continue;
    }

    const depth = prefixMatch[1].length / 3;
    const content = line.slice(prefixMatch[0].length).trim();
    const headerMatch = content.match(NODE_HEADER_RE);

    if (!headerMatch) {
      warnings.push(`Line ${i + 1}: unrecognized plan step, skipped: "${line.trim()}"`);
      continue;
    }

    const groups = headerMatch.groups!;
    const node = makeNode(line);
    node.operation = groups.op.toUpperCase();
    if (groups.relation) node.relationName = groups.relation;
    if (groups.index) node.indexName = groups.index.trim();
    if (groups.cond) node.filter = groups.cond.trim();
    nodeCount++;
    node.id = `n${nodeCount}`;

    while (stack.length > 0 && stack[stack.length - 1].depth >= depth) {
      stack.pop();
    }
    const parent = stack[stack.length - 1]?.node ?? root;
    parent.children.push(node);
    stack.push({ depth, node });
  }

  if (root.children.length === 0) {
    throw new PlanParseError("No recognizable SQLite query plan lines found");
  }

  return {
    root,
    dialect: "sqlite",
    hasActualStats: false,
    warnings,
  };
}
