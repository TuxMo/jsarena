import type { Coordinates } from "../contracts/state";
export type BoardSize = { readonly columns: number; readonly rows: number };
export type CanvasSize = { readonly width: number; readonly height: number };
export class BoardGeometry {
  private static readonly MARGIN = 48;
  private static readonly BORDER = BoardGeometry.MARGIN * 2;
  private static readonly MAX_CELL_SIZE = 96;
  private constructor(
    private readonly size: number,
    private readonly corner: Coordinates,
  ) {}
  static of(board: BoardSize, canvas: CanvasSize): BoardGeometry {
    const columns = Math.floor((canvas.width - BoardGeometry.BORDER) / board.columns);
    const rows = Math.floor((canvas.height - BoardGeometry.BORDER) / board.rows);
    const size = Math.min(columns, rows, BoardGeometry.MAX_CELL_SIZE);
    const x = Math.floor((canvas.width - size * board.columns) / 2);
    return new BoardGeometry(size, { x, y: Math.floor((canvas.height - size * board.rows) / 2) });
  }
  margin(): number {
    return BoardGeometry.MARGIN;
  }
  cellSize(): number {
    return this.size;
  }
  origin(): Coordinates {
    return this.corner;
  }
  cellOrigin(cell: Coordinates): Coordinates {
    return {
      x: this.corner.x + cell.x * this.size,
      y: this.corner.y + cell.y * this.size,
    };
  }
  cellCenter(cell: Coordinates): Coordinates {
    const half = this.size / 2;
    const origin = this.cellOrigin(cell);
    return { x: origin.x + half, y: origin.y + half };
  }
}
