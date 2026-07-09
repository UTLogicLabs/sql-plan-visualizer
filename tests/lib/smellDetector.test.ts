import { describe, expect, it } from "vitest";
import { detectSmells, SEQ_SCAN_ROW_THRESHOLD, MISMATCH_FACTOR_THRESHOLD } from "~/lib/smellDetector";
import type { PlanNode } from "~/lib/parsers/types";

function node(overrides: Partial<PlanNode> = {}): PlanNode {
  return { id: "n1", operation: "Seq Scan", extra: {}, rawText: "", children: [], ...overrides };
}

describe("detectSmells: seq-scan-large-table", () => {
  it("does not flag a seq scan at or below the threshold", () => {
    const root = node({ actualRows: SEQ_SCAN_ROW_THRESHOLD });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "seq-scan-large-table")).toBe(false);
  });

  it("flags a seq scan above the threshold and suggests an index when a filter column is present", () => {
    const root = node({
      relationName: "orders",
      actualRows: SEQ_SCAN_ROW_THRESHOLD + 1,
      filter: "(customer_id = 5)",
    });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "seq-scan-large-table")).toBe(true);
    const suggestion = findings.find((f) => f.ruleId === "missing-index-candidate");
    expect(suggestion?.suggestion).toBe("Consider an index on orders(customer_id).");
  });
});

describe("detectSmells: nested-loop-high-rows", () => {
  it("flags a nested loop whose inner side runs many rows across many loops", () => {
    const root = node({
      operation: "Nested Loop",
      children: [
        node({ id: "n2", operation: "Index Scan" }),
        node({ id: "n3", operation: "Seq Scan", relationName: "orders", actualRows: 5000, actualLoops: 10 }),
      ],
    });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "nested-loop-high-rows")).toBe(true);
  });

  it("does not flag a nested loop with a cheap inner side", () => {
    const root = node({
      operation: "Nested Loop",
      children: [node({ id: "n2" }), node({ id: "n3", actualRows: 5, actualLoops: 10 })],
    });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "nested-loop-high-rows")).toBe(false);
  });
});

describe("detectSmells: sort-spill", () => {
  it("flags an external merge sort", () => {
    const root = node({ operation: "Sort", extra: { "Sort Method": "external merge  Disk: 12345kB" } });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "sort-spill")).toBe(true);
  });

  it("does not flag an in-memory quicksort", () => {
    const root = node({ operation: "Sort", extra: { "Sort Method": "quicksort  Memory: 30kB" } });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "sort-spill")).toBe(false);
  });
});

describe("detectSmells: row-estimate-mismatch", () => {
  it("flags a mismatch at or above the threshold", () => {
    const root = node({ estimatedRows: 100, actualRows: 100 * MISMATCH_FACTOR_THRESHOLD });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "row-estimate-mismatch")).toBe(true);
  });

  it("does not flag a mismatch below the threshold", () => {
    const root = node({ estimatedRows: 100, actualRows: 250 });
    const findings = detectSmells(root, "postgres", true);
    expect(findings.some((f) => f.ruleId === "row-estimate-mismatch")).toBe(false);
  });

  it("is skipped entirely when the plan has no actual stats", () => {
    const root = node({ estimatedRows: 100, actualRows: 100 * MISMATCH_FACTOR_THRESHOLD });
    const findings = detectSmells(root, "postgres", false);
    expect(findings.some((f) => f.ruleId === "row-estimate-mismatch")).toBe(false);
  });
});

describe("detectSmells: sqlite-scan-no-index", () => {
  it("flags a SCAN step as a possible smell", () => {
    const root = node({ operation: "QUERY PLAN", children: [node({ id: "n2", operation: "SCAN", relationName: "orders" })] });
    const findings = detectSmells(root, "sqlite", false);
    expect(findings.some((f) => f.ruleId === "sqlite-scan-no-index")).toBe(true);
  });

  it("does not flag a SEARCH step", () => {
    const root = node({ operation: "QUERY PLAN", children: [node({ id: "n2", operation: "SEARCH", relationName: "orders" })] });
    const findings = detectSmells(root, "sqlite", false);
    expect(findings.some((f) => f.ruleId === "sqlite-scan-no-index")).toBe(false);
  });
});
