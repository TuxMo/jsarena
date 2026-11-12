import type { Coordinates } from "../contracts/state";

const MAX_CELL_SIZE = 96;

export const BOARD_MARGIN = 24;

export type BoardSize = { readonly columns: number; readonly rows: number };

export type CanvasSize = { readonly width: number; readonly height: number };

export type BoardLayout = {
  readonly cellSize: number;
  readonly originX: number;
  readonly originY: number;
};

export function boardLayout(board: BoardSize, canvas: CanvasSize): BoardLayout {
  const fitted = Math.min(
    Math.floor((canvas.width - BOARD_MARGIN * 2) / board.columns),
    Math.floor((canvas.height - BOARD_MARGIN * 2) / board.rows),
  );
  const cellSize = Math.min(fitted, MAX_CELL_SIZE);
  const originX = Math.floor((canvas.width - cellSize * board.columns) / 2);
  const originY = Math.floor((canvas.height - cellSize * board.rows) / 2);
  return { cellSize, originX, originY };
}

export function cellCenter(cell: Coordinates, layout: BoardLayout): Coordinates {
  const half = layout.cellSize / 2;
  return {
    x: layout.originX + cell.x * layout.cellSize + half,
    y: layout.originY + cell.y * layout.cellSize + half,
  };
}
