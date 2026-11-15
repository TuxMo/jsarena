import type Phaser from "phaser";
import type { BoardLayout, CellKindName, Coordinates } from "../contracts/state";
import { Board } from "../engine/space/board";
import { CellPainters } from "./board/cell-painters";
import { Square } from "./board/square";
import type { BoardGeometry } from "./layout";

type Graphics = Phaser.GameObjects.Graphics;
export class BoardPainter {
  private static readonly GRID = 0x30284a;
  private static readonly HIGHLIGHT = 0xffd166;
  private static readonly HIGHLIGHT_INSET = 4;
  constructor(
    private readonly graphics: Graphics,
    private readonly geometry: BoardGeometry,
  ) {}
  paintBoard(board: BoardLayout): void {
    this.graphics.clear();
    for (const { position, kind } of new Board(board).placedCells()) {
      this.paintCell(kind, this.squareAt(position));
    }
  }
  paintHighlights(cells: readonly Coordinates[]): void {
    this.graphics.clear();
    this.graphics.lineStyle(4, BoardPainter.HIGHLIGHT);
    for (const cell of cells) {
      this.paintHighlight(this.squareAt(cell).inset(BoardPainter.HIGHLIGHT_INSET));
    }
  }
  private paintCell(kind: CellKindName, square: Square): void {
    CellPainters.ALL.paint(kind, this.graphics, square);
    this.graphics.lineStyle(1, BoardPainter.GRID);
    square.outline(this.graphics);
  }
  private paintHighlight(square: Square): void {
    square.outline(this.graphics);
    square.cross(this.graphics);
  }
  private squareAt(cell: Coordinates): Square {
    return new Square(this.geometry.cellOrigin(cell), this.geometry.cellSize());
  }
}
