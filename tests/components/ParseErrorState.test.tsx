import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ParseErrorState } from "~/components/ParseErrorState";

describe("ParseErrorState", () => {
  it("renders the error message and line info", () => {
    render(
      <ParseErrorState
        message="No recognizable Postgres plan lines found"
        lineNumber={3}
        rawLine="garbage"
        onLoadExample={vi.fn()}
      />
    );
    expect(screen.getByText("No recognizable Postgres plan lines found")).toBeInTheDocument();
    expect(screen.getByText(/Line 3/)).toBeInTheDocument();
  });

  it("invokes onLoadExample with the Postgres example when requested", () => {
    const onLoadExample = vi.fn();
    render(<ParseErrorState message="oops" onLoadExample={onLoadExample} />);
    screen.getAllByText("Load example")[0].click();
    expect(onLoadExample).toHaveBeenCalledWith(expect.stringContaining("Seq Scan"), "postgres");
  });
});
