import { Board } from "@src/core/engine/space/board";
import { describe, expect, it } from "vitest";

const board = new Board({ rows: ["#.^", "..E"] });

describe("Board", () => {
  it("reports width from the row length and height from the row count", () => {
    expect([board.width(), board.height()]).toEqual([3, 2]);
  });

  it("reports zero width for an empty layout", () => {
    expect(new Board({ rows: [] }).width()).toBe(0);
  });

  it("reads wall, floor, trap, and exit cells by coordinates", () => {
    const kinds = [
      board.cellAt({ x: 0, y: 0 }),
      board.cellAt({ x: 1, y: 0 }),
      board.cellAt({ x: 2, y: 0 }),
      board.cellAt({ x: 2, y: 1 }),
    ];
    expect(kinds).toEqual(["wall", "floor", "trap", "exit"]);
  });

  it("has no cell beyond the right edge or above the top", () => {
    expect([board.cellAt({ x: 3, y: 0 }), board.cellAt({ x: 0, y: -1 })]).toEqual([
      undefined,
      undefined,
    ]);
  });

  it("expands rows into a grid of cell kinds", () => {
    expect(board.cells()).toEqual([
      ["wall", "floor", "trap"],
      ["floor", "floor", "exit"],
    ]);
  });

  it("lists every position holding a cell kind", () => {
    expect(board.positionsOf("floor")).toEqual([
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ]);
  });

  it("lists every cell with its position, row by row", () => {
    expect(new Board({ rows: ["#.", "^E"] }).placedCells()).toEqual([
      { position: { x: 0, y: 0 }, kind: "wall" },
      { position: { x: 1, y: 0 }, kind: "floor" },
      { position: { x: 0, y: 1 }, kind: "trap" },
      { position: { x: 1, y: 1 }, kind: "exit" },
    ]);
  });

  it("rejects a layout with an unknown symbol", () => {
    expect(() => new Board({ rows: [".?"] }).cells()).toThrow('Unknown board symbol "?"');
  });
});
