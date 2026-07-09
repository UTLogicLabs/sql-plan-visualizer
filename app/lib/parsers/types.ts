export type Dialect = "postgres" | "sqlite";

export interface PlanNode {
  id: string;
  operation: string;
  relationName?: string;
  indexName?: string;
  estimatedCost?: { startup: number; total: number };
  estimatedRows?: number;
  estimatedWidth?: number;
  actualRows?: number;
  actualLoops?: number;
  actualTimeMs?: { startup: number; total: number };
  filter?: string;
  extra: Record<string, string>;
  rawText: string;
  children: PlanNode[];
}

export interface ParseResult {
  root: PlanNode;
  dialect: Dialect;
  planningTimeMs?: number;
  executionTimeMs?: number;
  hasActualStats: boolean;
  warnings: string[];
}

export class PlanParseError extends Error {
  lineNumber?: number;
  rawLine?: string;

  constructor(message: string, lineNumber?: number, rawLine?: string) {
    super(message);
    this.name = "PlanParseError";
    this.lineNumber = lineNumber;
    this.rawLine = rawLine;
  }
}

export function countDescendants(node: PlanNode): number {
  return node.children.reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}

export function walkPlanTree(node: PlanNode, visit: (node: PlanNode) => void): void {
  visit(node);
  for (const child of node.children) {
    walkPlanTree(child, visit);
  }
}
