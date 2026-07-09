import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanNodeCard } from "~/components/PlanNodeCard";
import type { PlanNode } from "~/lib/parsers/types";

function node(overrides: Partial<PlanNode> = {}): PlanNode {
  return { id: "n1", operation: "Seq Scan", extra: {}, rawText: "", children: [], ...overrides };
}

describe("PlanNodeCard", () => {
  it("omits cost/actual fields entirely when the data is unavailable", () => {
    render(
      <PlanNodeCard
        node={node({ relationName: "orders" })}
        colorMode="cost"
        maxCostInTree={0}
        collapsed={false}
        onToggleCollapse={vi.fn()}
        findings={[]}
        registerRef={vi.fn()}
        highlighted={false}
      />
    );
    expect(screen.getByText("Seq Scan")).toBeInTheDocument();
    expect(screen.queryByText(/cost=/)).not.toBeInTheDocument();
    expect(screen.queryByText(/actual rows=/)).not.toBeInTheDocument();
  });

  it("renders cost and actual row fields when present", () => {
    render(
      <PlanNodeCard
        node={node({
          estimatedCost: { startup: 0, total: 100 },
          estimatedRows: 10,
          actualRows: 12,
        })}
        colorMode="cost"
        maxCostInTree={100}
        collapsed={false}
        onToggleCollapse={vi.fn()}
        findings={[]}
        registerRef={vi.fn()}
        highlighted={false}
      />
    );
    expect(screen.getByText(/cost=0.00..100.00/)).toBeInTheDocument();
    expect(screen.getByText(/actual rows=12/)).toBeInTheDocument();
  });

  it("shows a hidden-node count when collapsed with children", () => {
    render(
      <PlanNodeCard
        node={node({ children: [node({ id: "n2" }), node({ id: "n3" })] })}
        colorMode="cost"
        maxCostInTree={0}
        collapsed={true}
        onToggleCollapse={vi.fn()}
        findings={[]}
        registerRef={vi.fn()}
        highlighted={false}
      />
    );
    expect(screen.getByText("2 nodes hidden")).toBeInTheDocument();
  });
});
