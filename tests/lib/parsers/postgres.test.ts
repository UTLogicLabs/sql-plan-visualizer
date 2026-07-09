import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { parsePostgresPlan } from "~/lib/parsers/postgres";
import { PlanParseError } from "~/lib/parsers/types";

function fixture(name: string): string {
  return readFileSync(join(__dirname, "../../fixtures/postgres", name), "utf-8");
}

describe("parsePostgresPlan", () => {
  it("parses a simple seq scan with ANALYZE stats", () => {
    const result = parsePostgresPlan(fixture("simple-seq-scan.txt"));
    expect(result.dialect).toBe("postgres");
    expect(result.hasActualStats).toBe(true);
    expect(result.root.operation).toBe("Seq Scan");
    expect(result.root.relationName).toBe("orders");
    expect(result.root.estimatedRows).toBe(49821);
    expect(result.root.actualRows).toBe(49821);
    expect(result.root.actualLoops).toBe(1);
    expect(result.root.filter).toBe("(customer_id = 5)");
    expect(result.planningTimeMs).toBeCloseTo(0.123);
    expect(result.executionTimeMs).toBeCloseTo(47.891);
    expect(result.root.children).toHaveLength(0);
  });

  it("parses a nested loop join with two indexed children", () => {
    const result = parsePostgresPlan(fixture("nested-loop-join.txt"));
    expect(result.root.operation).toBe("Nested Loop");
    expect(result.root.children).toHaveLength(2);

    const [outer, inner] = result.root.children;
    expect(outer.operation).toBe("Index Scan");
    expect(outer.indexName).toBe("orders_customer_id_idx");
    expect(outer.relationName).toBe("orders");
    expect(outer.filter).toBe("(customer_id = 5)");

    expect(inner.operation).toBe("Index Scan");
    expect(inner.indexName).toBe("customers_pkey");
    expect(inner.actualLoops).toBe(10);
  });

  it("handles plain EXPLAIN without ANALYZE stats gracefully", () => {
    const result = parsePostgresPlan(fixture("explain-no-analyze.txt"));
    expect(result.hasActualStats).toBe(false);
    expect(result.root.actualRows).toBeUndefined();
    expect(result.root.actualLoops).toBeUndefined();
    expect(result.root.estimatedRows).toBe(49821);
    expect(result.planningTimeMs).toBeUndefined();
  });

  it("captures Sort Method and Buffers detail lines in extra", () => {
    const result = parsePostgresPlan(fixture("with-buffers-and-sort-spill.txt"));
    expect(result.root.operation).toBe("Sort");
    expect(result.root.extra["Sort Method"]).toMatch(/external merge/i);
    expect(result.root.extra["Buffers"]).toContain("shared hit=1200");
    expect(result.root.children).toHaveLength(1);
    expect(result.root.children[0].operation).toBe("Seq Scan");
  });

  it("captures both Index Cond and Filter on the same node", () => {
    const result = parsePostgresPlan(fixture("index-scan-with-filter.txt"));
    expect(result.root.operation).toBe("Index Scan");
    expect(result.root.indexName).toBe("orders_pkey");
    expect(result.root.filter).toContain("(id = 42)");
    expect(result.root.filter).toContain("(status = 'shipped'::text)");
  });

  it("throws PlanParseError for unrecognized text", () => {
    expect(() => parsePostgresPlan(fixture("malformed.txt"))).toThrow(PlanParseError);
  });
});
