import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { parseSqlitePlan } from "~/lib/parsers/sqlite";
import { PlanParseError } from "~/lib/parsers/types";

function fixture(name: string): string {
  return readFileSync(join(__dirname, "../../fixtures/sqlite", name), "utf-8");
}

describe("parseSqlitePlan", () => {
  it("parses a single table scan under a synthetic root", () => {
    const result = parseSqlitePlan(fixture("scan-table.txt"));
    expect(result.dialect).toBe("sqlite");
    expect(result.hasActualStats).toBe(false);
    expect(result.root.children).toHaveLength(1);
    const scan = result.root.children[0];
    expect(scan.operation).toBe("SCAN");
    expect(scan.relationName).toBe("orders");
    expect(scan.estimatedCost).toBeUndefined();
    expect(scan.actualRows).toBeUndefined();
  });

  it("parses two sibling SEARCH steps with index/condition info", () => {
    const result = parseSqlitePlan(fixture("search-with-index.txt"));
    expect(result.root.children).toHaveLength(2);
    const [first, second] = result.root.children;
    expect(first.operation).toBe("SEARCH");
    expect(first.relationName).toBe("orders");
    expect(first.indexName).toMatch(/idx_orders_customer_id/);
    expect(first.filter).toBe("customer_id=?");
    expect(second.indexName).toMatch(/INTEGER PRIMARY KEY/i);
  });

  it("parses a nested compound query plan", () => {
    const result = parseSqlitePlan(fixture("compound-query.txt"));
    const compound = result.root.children[0];
    expect(compound.operation).toBe("COMPOUND QUERY");
    expect(compound.children).toHaveLength(2);
    expect(compound.children[0].operation).toBe("LEFT-MOST SUBQUERY");
    expect(compound.children[0].children[0].relationName).toBe("orders");
  });

  it("throws PlanParseError for unrecognized text", () => {
    expect(() => parseSqlitePlan(fixture("malformed.txt"))).toThrow(PlanParseError);
  });
});
