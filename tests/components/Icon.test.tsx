import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon } from "~/components/Icon";

describe("Icon", () => {
  it("renders a <use> referencing the sprite by name", () => {
    const { container } = render(<Icon name="Sun" />);
    const use = container.querySelector("use");
    expect(use?.getAttribute("href")).toBe("/icons/sprite.svg#Sun");
  });

  it("applies the requested size to width and height", () => {
    const { container } = render(<Icon name="Moon" size={24} />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("width")).toBe("24");
    expect(svg?.getAttribute("height")).toBe("24");
  });
});
