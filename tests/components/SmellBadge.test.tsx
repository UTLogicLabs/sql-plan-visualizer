import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SmellBadge } from "~/components/SmellBadge";
import type { Finding } from "~/lib/smellDetector";

function finding(overrides: Partial<Finding> = {}): Finding {
  return {
    id: "f1",
    ruleId: "seq-scan-large-table",
    severity: "warning",
    affectedNodeId: "n1",
    message: "message",
    ...overrides,
  };
}

describe("SmellBadge", () => {
  it("shows a distinct label for missing-index-candidate findings", () => {
    render(<SmellBadge finding={finding({ ruleId: "missing-index-candidate" })} />);
    expect(screen.getByText("index?")).toBeInTheDocument();
  });

  it("shows a generic marker for other findings", () => {
    render(<SmellBadge finding={finding()} />);
    expect(screen.getByText("!")).toBeInTheDocument();
  });
});
