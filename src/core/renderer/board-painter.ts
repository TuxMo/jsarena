import type Phaser from "phaser";
import type { BoardLayout, CellKindName, Coordinates } from "../contracts/state";
import { Board } from "../engine/space/board";
import { CellPainters } from "./board/cell-painters";
import type { BoardGeometry } from "./layout";
import type { ProjectedCell } from "./projection/projected-cell";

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
      this.paintCell(kind, this.geometry.cell(position));
    }
  }
  paintHighlights(cells: readonly Coordinates[]): void {
    this.graphics.clear();
    this.graphics.lineStyle(4, BoardPainter.HIGHLIGHT);
    for (const cell of cells) {
      const projected = this.geometry.cell(cell);
      this.paintHighlight(projected.inset(BoardPainter.HIGHLIGHT_INSET));
    }
  }
  private paintCell(kind: CellKindName, cell: ProjectedCell): void {
    CellPainters.ALL.paint(kind, this.graphics, cell);
    this.graphics.lineStyle(1, BoardPainter.GRID);
    cell.outline(this.graphics);
  }
  private paintHighlight(cell: ProjectedCell): void {
    cell.outline(this.graphics);
    cell.cross(this.graphics);
  }
}
