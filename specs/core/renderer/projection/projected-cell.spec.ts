import { ProjectedCell } from "@src/core/renderer/projection/projected-cell";
import { describe, expect, it } from "vitest";

const CELL = new ProjectedCell([
  { x: 20, y: 10 },
  { x: 60, y: 10 },
  { x: 70, y: 50 },
  { x: 10, y: 50 },
]);

describe("ProjectedCell", () => {
  it("interpolates positions across its perspective quadrilateral", () => {
    expect(CELL.at(0.5, 0.5)).toEqual({ x: 40, y: 30 });
  });
  it("reports its rear edge width", () => {
    expect(CELL.width()).toBe(40);
  });
  it("insets along the projected surface", () => {
    expect(CELL.inset(4).at(0, 0)).toEqual({ x: 23.2, y: 14 });
  });
});
