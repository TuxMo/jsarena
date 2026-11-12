import type Phaser from "phaser";
import {
  CELL_KINDS,
  type CellKind,
  type Coordinates,
  type BoardLayout as Layout,
} from "../contracts/state";
import { Board } from "../engine/space/board";
import type { BoardLayout } from "./layout";

export const BOARD_COLORS = {
  floor: 0x221c33,
  grid: 0x30284a,
  wall: 0x4a4064,
  mortar: 0x2b2440,
  trap: 0x3d1f2e,
  spike: 0xff6b6b,
  exit: 0x1d3b30,
  door: 0x3ddc84,
  highlight: 0xffd166,
} as const;

type Square = { readonly origin: Coordinates; readonly size: number };

type Graphics = Phaser.GameObjects.Graphics;

type CellPainter = (graphics: Graphics, square: Square) => void;

type Line = readonly [number, number, number, number];

const SPIKE_OFFSETS = [0.2, 0.5, 0.8] as const;

const SPIKE = { base: 0.75, tip: 0.3, halfWidth: 0.1 } as const;

const DOOR = {
  line: 3,
  left: 0.3,
  top: 0.25,
  width: 0.4,
  height: 0.6,
  knobX: 0.62,
  knobY: 0.58,
  knobRadius: 0.04,
} as const;

const HIGHLIGHT_INSET = 4;

const CELL_PAINTERS: Readonly<Record<CellKind, CellPainter>> = {
  [CELL_KINDS.floor]: (graphics, square) => fill(graphics, square, BOARD_COLORS.floor),
  [CELL_KINDS.wall]: (graphics, square) => {
    fill(graphics, square, BOARD_COLORS.wall);
    graphics.lineStyle(2, BOARD_COLORS.mortar);
    strokeLines(graphics, mortarLines(square));
  },
  [CELL_KINDS.trap]: (graphics, square) => {
    fill(graphics, square, BOARD_COLORS.trap);
    graphics.fillStyle(BOARD_COLORS.spike);
    paintSpikes(graphics, square);
  },
  [CELL_KINDS.exit]: (graphics, square) => {
    fill(graphics, square, BOARD_COLORS.exit);
    paintDoor(graphics, square);
  },
};

export function paintBoard(graphics: Graphics, board: Layout, layout: BoardLayout): void {
  graphics.clear();
  for (const { position, kind } of new Board(board).placedCells()) {
    paintCell(graphics, kind, squareAt(position, layout));
  }
}

export function paintHighlights(
  graphics: Graphics,
  cells: readonly Coordinates[],
  layout: BoardLayout,
): void {
  graphics.clear();
  graphics.lineStyle(4, BOARD_COLORS.highlight);
  for (const cell of cells) {
    paintHighlight(graphics, inset(squareAt(cell, layout), HIGHLIGHT_INSET));
  }
}

function paintCell(graphics: Graphics, kind: CellKind, square: Square): void {
  CELL_PAINTERS[kind](graphics, square);
  graphics.lineStyle(1, BOARD_COLORS.grid);
  graphics.strokeRect(square.origin.x, square.origin.y, square.size, square.size);
}

function paintHighlight(graphics: Graphics, square: Square): void {
  const { origin, size } = square;
  graphics.strokeRect(origin.x, origin.y, size, size);
  strokeLines(graphics, [
    [origin.x, origin.y, origin.x + size, origin.y + size],
    [origin.x + size, origin.y, origin.x, origin.y + size],
  ]);
}

function mortarLines({ origin, size }: Square): Line[] {
  const middle = origin.y + size / 2;
  return [
    [origin.x, middle, origin.x + size, middle],
    [origin.x + size / 2, origin.y, origin.x + size / 2, middle],
    [origin.x + size / 4, middle, origin.x + size / 4, origin.y + size],
  ];
}

function paintSpikes(graphics: Graphics, { origin, size }: Square): void {
  for (const offset of SPIKE_OFFSETS) {
    const x = origin.x + size * offset;
    const base = origin.y + size * SPIKE.base;
    const half = size * SPIKE.halfWidth;
    graphics.fillTriangle(x - half, base, x, origin.y + size * SPIKE.tip, x + half, base);
  }
}

function paintDoor(graphics: Graphics, { origin, size }: Square): void {
  graphics.lineStyle(DOOR.line, BOARD_COLORS.door);
  graphics.strokeRect(
    origin.x + size * DOOR.left,
    origin.y + size * DOOR.top,
    size * DOOR.width,
    size * DOOR.height,
  );
  graphics.fillStyle(BOARD_COLORS.door);
  graphics.fillCircle(
    origin.x + size * DOOR.knobX,
    origin.y + size * DOOR.knobY,
    size * DOOR.knobRadius,
  );
}

function strokeLines(graphics: Graphics, lines: readonly Line[]): void {
  for (const line of lines) {
    graphics.lineBetween(...line);
  }
}

function squareAt(cell: Coordinates, layout: BoardLayout): Square {
  const origin = {
    x: layout.originX + cell.x * layout.cellSize,
    y: layout.originY + cell.y * layout.cellSize,
  };
  return { origin, size: layout.cellSize };
}

function inset({ origin, size }: Square, margin: number): Square {
  return { origin: { x: origin.x + margin, y: origin.y + margin }, size: size - margin * 2 };
}

function fill(graphics: Graphics, { origin, size }: Square, color: number): void {
  graphics.fillStyle(color);
  graphics.fillRect(origin.x, origin.y, size, size);
}
