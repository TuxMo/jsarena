import { BOARD_MARGIN, boardLayout, cellCenter } from "@src/core/renderer/layout";
import { describe, expect, it } from "vitest";

const CANVAS = { width: 480, height: 480 };

describe("boardLayout", () => {
  it("fits an 8 by 8 duel inside the margin with whole-pixel cells", () => {
    expect(boardLayout({ columns: 8, rows: 8 }, CANVAS)).toEqual({
      cellSize: 54,
      originX: 24,
      originY: 24,
    });
  });

  it("leaves room for labels above the top row and numbers beside the last column", () => {
    const layout = boardLayout({ columns: 8, rows: 8 }, CANVAS);
    expect([
      layout.originY >= BOARD_MARGIN,
      CANVAS.width - (layout.originX + 8 * layout.cellSize) >= BOARD_MARGIN,
    ]).toEqual([true, true]);
  });

  it("caps cells for small lesson maps and centers the board", () => {
    expect(boardLayout({ columns: 3, rows: 3 }, CANVAS)).toEqual({
      cellSize: 96,
      originX: 96,
      originY: 96,
    });
  });

  it("uses the tighter dimension for wide boards", () => {
    expect(boardLayout({ columns: 6, rows: 5 }, CANVAS)).toEqual({
      cellSize: 72,
      originX: 24,
      originY: 60,
    });
  });
});

describe("cellCenter", () => {
  it("finds the pixel center of a cell", () => {
    expect(cellCenter({ x: 2, y: 1 }, { cellSize: 60, originX: 10, originY: 20 })).toEqual({
      x: 160,
      y: 110,
    });
  });
});
