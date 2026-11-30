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
  it("fits an 8 by 8 duel on the projected playable plane", () => {
    expect(geometryOf(8, 8)).toEqual({
      cellSize: 48,
      originX: 62,
      originY: 112,
    });
  });
  it("leaves room for labels above and foreground masonry below the plane", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    const foreground = geometry.cell({ x: 7, y: 7 }).at(1, 1);
    expect([geometry.origin().y >= geometry.margin(), CANVAS.width - foreground.x >= 32]).toEqual([
      true,
      true,
    ]);
  });
  it("caps cells for small lesson maps and centers the board", () => {
    expect(geometryOf(3, 3)).toEqual({
      cellSize: 96,
      originX: 62,
      originY: 112,
    });
  });
  it("uses the tighter dimension for wide boards", () => {
    expect(geometryOf(6, 5)).toEqual({
      cellSize: 64,
      originX: 62,
      originY: 112,
    });
  });
});
describe("BoardGeometry.cellCenter", () => {
  it("projects rear cells toward the horizon", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    expect(geometry.cellCenter({ x: 2, y: 1 })).toEqual({ x: 172, y: 162 });
  });
  it("widens cells toward the foreground", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    expect([geometry.cell({ x: 0, y: 0 }).width(), geometry.cell({ x: 0, y: 7 }).width()]).toEqual([
      45, 49,
    ]);
  });

  it("compresses rear rows and expands foreground rows", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    const rear = geometry.cell({ x: 0, y: 0 });
    const front = geometry.cell({ x: 0, y: 7 });
    expect(front.at(0, 1).y - front.at(0, 0).y).toBeGreaterThan(rear.at(0, 1).y - rear.at(0, 0).y);
  });
});
describe("BoardGeometry actor perspective", () => {
  it("keeps actors larger than their rear cell footprint", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    expect(geometry.actorScale({ x: 0, y: 0 })).toBeGreaterThan(1.15);
  });

  it("scales foreground actors larger than rear actors", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    expect([geometry.actorScale({ x: 0, y: 0 }), geometry.actorScale({ x: 0, y: 7 })]).toEqual([
      1.32, 1.62,
    ]);
  });
  it("places foreground actors above rear actors in the display list", () => {
    const geometry = BoardGeometry.of({ columns: 8, rows: 8 }, CANVAS);
    expect(geometry.actorDepth({ x: 0, y: 7 })).toBeGreaterThan(
      geometry.actorDepth({ x: 0, y: 0 }),
    );
  });
});
