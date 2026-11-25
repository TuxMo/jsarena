import { BoardGeometry } from "@src/core/renderer/layout";
import { describe, expect, it } from "vitest";

const CANVAS = { width: 480, height: 480 };
function geometryOf(columns: number, rows: number) {
  const geometry = BoardGeometry.of({ columns, rows }, CANVAS);
  return {
    cellSize: geometry.cellSize(),
    originX: geometry.origin().x,
    originY: geometry.origin().y,
  };
}
describe("BoardGeometry.of", () => {
  it("fits an 8 by 8 duel inside the margin with whole-pixel cells", () => {
    expect(geometryOf(8, 8)).toEqual({
      cellSize: 48,
      originX: 48,
      originY: 48,
    });
  });
  it("leaves room for labels above the top row and numbers beside the last column", () => {
    const layout = geometryOf(8, 8);
    const margin = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS).margin();
    expect([
      layout.originY >= margin,
      CANVAS.width - (layout.originX + 8 * layout.cellSize) >= margin,
    ]).toEqual([true, true]);
  });
  it("caps cells for small lesson maps and centers the board", () => {
    expect(geometryOf(3, 3)).toEqual({
      cellSize: 96,
      originX: 96,
      originY: 96,
    });
  });
  it("uses the tighter dimension for wide boards", () => {
    expect(geometryOf(6, 5)).toEqual({
      cellSize: 64,
      originX: 48,
      originY: 80,
    });
  });
});
describe("BoardGeometry.cellCenter", () => {
  it("finds the pixel center of a cell", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    expect(geometry.cellCenter({ x: 2, y: 1 })).toEqual({ x: 168, y: 120 });
  });
});
