import { SvgMarkup, SvgPaint } from "@src/core/appearance/svg";
import { describe, expect, it } from "vitest";

describe("svg helpers", () => {
  it("wraps content in a 64-unit SVG document", () => {
    expect(SvgMarkup.document(new SvgMarkup("<g/>")).text()).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g/></svg>',
    );
  });

  it("writes a path with its data and attributes", () => {
    expect(SvgMarkup.path("M1 2 L3 4", new SvgPaint('fill="#000000"')).text()).toBe(
      '<path d="M1 2 L3 4" fill="#000000"/>',
    );
  });

  it("writes a filled circle", () => {
    expect(SvgMarkup.circle({ x: 10, y: 12 }, 3, "#ffffff").text()).toBe(
      '<circle cx="10" cy="12" r="3" fill="#ffffff"/>',
    );
  });

  it("describes an unfilled rounded stroke", () => {
    expect(SvgPaint.stroked("#111111", 2).text()).toBe(
      'fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"',
    );
  });

  it("describes a filled shape with an outline", () => {
    expect(SvgPaint.filled("#eeeeee", "#111111", 3).text()).toBe(
      'fill="#eeeeee" stroke="#111111" stroke-width="3" stroke-linejoin="round"',
    );
  });

  it("writes a translucent ellipse with explicit paint", () => {
    expect(
      SvgMarkup.translucentEllipse(
        { x: 12, y: 14 },
        { x: 5, y: 3 },
        'fill="#ffffff" opacity="0.4"',
      ).text(),
    ).toBe('<ellipse cx="12" cy="14" rx="5" ry="3" fill="#ffffff" opacity="0.4"/>');
  });
});
