import { describe, expect, it } from "vitest";
import { computeMismatch, costToColor, mismatchToColor } from "~/lib/colorScale";
import type { PlanNode } from "~/lib/parsers/types";

function node(overrides: Partial<PlanNode> = {}): PlanNode {
  return { id: "n1", operation: "Seq Scan", extra: {}, rawText: "", children: [], ...overrides };
}

describe("costToColor", () => {
  it("returns a muted swatch when cost data is unavailable", () => {
    expect(costToColor(node(), 100)).toMatch(/^oklch\(90/);
  });

  it("returns a light swatch for the cheapest node", () => {
    const color = costToColor(node({ estimatedCost: { startup: 0, total: 1 } }), 1000);
    expect(color).toMatch(/^oklch\(9\d/);
  });

  it("returns a dark/saturated swatch for the most expensive node", () => {
    const color = costToColor(node({ estimatedCost: { startup: 0, total: 1000 } }), 1000);
    expect(color).toMatch(/^oklch\(55/);
  });
});

describe("computeMismatch", () => {
  it("returns null when actual stats are unavailable", () => {
    expect(computeMismatch(node({ estimatedRows: 100 }))).toBeNull();
  });

  it("buckets a factor just under 3 as success", () => {
    const result = computeMismatch(node({ estimatedRows: 100, actualRows: 290 }));
    expect(result?.bucket).toBe("success");
  });

  it("buckets a factor of exactly 3 as warning", () => {
    const result = computeMismatch(node({ estimatedRows: 100, actualRows: 300 }));
    expect(result?.bucket).toBe("warning");
  });

  it("buckets a factor just under 10 as warning", () => {
    const result = computeMismatch(node({ estimatedRows: 100, actualRows: 990 }));
    expect(result?.bucket).toBe("warning");
  });

  it("buckets a factor of exactly 10 as danger", () => {
    const result = computeMismatch(node({ estimatedRows: 100, actualRows: 1000 }));
    expect(result?.bucket).toBe("danger");
  });

  it("treats under-estimates the same as over-estimates via the inverse ratio", () => {
    const overEstimate = computeMismatch(node({ estimatedRows: 1000, actualRows: 100 }));
    const underEstimate = computeMismatch(node({ estimatedRows: 100, actualRows: 1000 }));
    expect(overEstimate?.factor).toBeCloseTo(underEstimate?.factor ?? -1);
  });
});

describe("mismatchToColor", () => {
  it("returns a muted swatch when mismatch cannot be computed", () => {
    expect(mismatchToColor(node())).toMatch(/^oklch\(90/);
  });

  it("returns distinct hues per bucket", () => {
    const success = mismatchToColor(node({ estimatedRows: 100, actualRows: 110 }));
    const warning = mismatchToColor(node({ estimatedRows: 100, actualRows: 500 }));
    const danger = mismatchToColor(node({ estimatedRows: 100, actualRows: 5000 }));
    expect(success).toMatch(/145\)$/);
    expect(warning).toMatch(/80\)$/);
    expect(danger).toMatch(/25\)$/);
  });
});
