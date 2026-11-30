import { isNear, pixelAt } from "@specs/helpers/ui/canvas";
import { ArenaRenderer } from "@src/core/renderer/arena-renderer";
import { ArenaScene } from "@src/core/renderer/arena-scene";
import { BoardGeometry } from "@src/core/renderer/layout";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const BOARD_COLORS = {
  floor: 0x14223a,
  floorFront: 0x0d1728,
  wallTop: 0x6b5b83,
  wallFront: 0x332a49,
  trap: 0x3d1f2e,
  spike: 0xff6b6b,
  portal: 0x75f2ee,
  highlight: 0xffd166,
} as const;
const BOARD = { rows: ["..#^E", "....."] };
const ARENA_SIZE = new ArenaScene().size();
const GEOMETRY = BoardGeometry.of(
  { columns: 5, rows: 2 },
  { width: ARENA_SIZE, height: ARENA_SIZE },
);
function cellPoint(column: number, fractionX: number, fractionY: number): [number, number] {
  const point = GEOMETRY.cell({ x: column, y: 0 }).at(fractionX, fractionY);
  return [Math.round(point.x), Math.round(point.y)];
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

  it("shades a lower face into every projected floor slab", () => {
    expect(isNear(sample(0, 0.5, 0.9), BOARD_COLORS.floorFront, 4)).toBe(true);
  });

  it("paints walls with a raised top face", () => {
    expect(isNear(sample(2, 0.2, 0.2), BOARD_COLORS.wallTop, 4)).toBe(true);
  });

  it("paints walls with a darker front face", () => {
    expect(isNear(sample(2, 0.5, 0.98), BOARD_COLORS.wallFront, 4)).toBe(true);
  });

  it("marks traps with spikes, not only with color", () => {
    expect([
      isNear(sample(3, 0.5, 0.7), BOARD_COLORS.spike),
      isNear(sample(3, 0.05, 0.1), BOARD_COLORS.trap, 4),
    ]).toEqual([true, true]);
  });

  it("draws the exit as a raised architectural portal", () => {
    expect(isNear(sample(4, 0.5, 0.56), BOARD_COLORS.portal)).toBe(true);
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
