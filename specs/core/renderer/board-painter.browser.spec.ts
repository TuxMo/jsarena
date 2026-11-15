import { isNear, pixelAt } from "@specs/helpers/ui/canvas";
import { ArenaRenderer } from "@src/core/renderer/arena-renderer";
import { ArenaScene } from "@src/core/renderer/arena-scene";
import { BoardGeometry } from "@src/core/renderer/layout";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const BOARD_COLORS = {
  floor: 0x221c33,
  wall: 0x4a4064,
  trap: 0x3d1f2e,
  spike: 0xff6b6b,
  door: 0x3ddc84,
  highlight: 0xffd166,
} as const;
const BOARD = { rows: ["..#^E"] };
const ARENA_SIZE = new ArenaScene().size();
const GEOMETRY = BoardGeometry.of(
  { columns: 5, rows: 1 },
  { width: ARENA_SIZE, height: ARENA_SIZE },
);
const CELL = GEOMETRY.cellSize();

function cellPoint(column: number, fractionX: number, fractionY: number): [number, number] {
  return [
    Math.round(GEOMETRY.origin().x + (column + fractionX) * CELL),
    Math.round(GEOMETRY.origin().y + fractionY * CELL),
  ];
}

let parent: HTMLDivElement;
let renderer: ArenaRenderer;

beforeAll(async () => {
  parent = document.createElement("div");
  document.body.append(parent);
  renderer = await ArenaRenderer.create(parent);
  await renderer.load({ board: BOARD, combatants: [] });
  await renderer.present(
    { round: 1, actors: [], highlights: [{ x: 1, y: 0 }] },
    { animate: false },
  );
});

afterAll(async () => {
  await renderer.destroy();
  parent.remove();
});

function sample(column: number, fractionX: number, fractionY: number): readonly number[] {
  return pixelAt(parent, ...cellPoint(column, fractionX, fractionY));
}

describe("BoardPainter.paintBoard", () => {
  it("paints floor cells in the floor color", () => {
    expect(isNear(sample(0, 0.5, 0.5), BOARD_COLORS.floor, 4)).toBe(true);
  });

  it("paints walls as bricks in the wall color", () => {
    expect(isNear(sample(2, 0.2, 0.2), BOARD_COLORS.wall, 4)).toBe(true);
  });

  it("marks traps with spikes, not only with color", () => {
    expect([
      isNear(sample(3, 0.5, 0.7), BOARD_COLORS.spike),
      isNear(sample(3, 0.05, 0.1), BOARD_COLORS.trap, 4),
    ]).toEqual([true, true]);
  });

  it("draws the exit as a door", () => {
    expect(isNear(sample(4, 0.3, 0.5), BOARD_COLORS.door)).toBe(true);
  });

  it("leaves the margin around the board unpainted", () => {
    expect(pixelAt(parent, 4, 4)[3] ?? 0).toBe(0);
  });
});

describe("BoardPainter.paintHighlights", () => {
  it("outlines a highlighted cell", () => {
    const [x, y] = cellPoint(1, 0, 0.4);
    expect(isNear(pixelAt(parent, x + 4, y), BOARD_COLORS.highlight)).toBe(true);
  });

  it("crosses the highlighted cell so the mark does not rely on color", () => {
    expect(isNear(sample(1, 0.5, 0.5), BOARD_COLORS.highlight)).toBe(true);
  });

  it("leaves unhighlighted cells alone", () => {
    const [x, y] = cellPoint(0, 0, 0.4);
    expect(isNear(pixelAt(parent, x + 4, y), BOARD_COLORS.highlight)).toBe(false);
  });
});
