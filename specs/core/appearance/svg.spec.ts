import { circle, filled, path, stroke, svgDocument } from "@src/core/appearance/svg";
import { describe, expect, it } from "vitest";

describe("svg helpers", () => {
  it("wraps content in a 64-unit SVG document", () => {
    expect(svgDocument("<g/>")).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g/></svg>',
    );
  });

  it("writes a path with its data and attributes", () => {
    expect(path("M1 2 L3 4", 'fill="#000000"')).toBe('<path d="M1 2 L3 4" fill="#000000"/>');
  });

  it("writes a filled circle", () => {
    expect(circle({ x: 10, y: 12 }, 3, "#ffffff")).toBe(
      '<circle cx="10" cy="12" r="3" fill="#ffffff"/>',
    );
  });

  it("describes an unfilled rounded stroke", () => {
    expect(stroke("#111111", 2)).toBe(
      'fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"',
    );
  });

  it("describes a filled shape with an outline", () => {
    expect(filled("#eeeeee", "#111111", 3)).toBe(
      'fill="#eeeeee" stroke="#111111" stroke-width="3" stroke-linejoin="round"',
    );
  });
});
