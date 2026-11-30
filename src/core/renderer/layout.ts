import type { Coordinates } from "../contracts/state";
import { ProjectedCell } from "./projection/projected-cell";
export type BoardSize = { readonly columns: number; readonly rows: number };
export type CanvasSize = { readonly width: number; readonly height: number };
class ProjectedPlane {
  private static readonly BORDER = 96;
  private static readonly MAX_CELL_SIZE = 96;
  private static readonly REAR = { left: 62, right: 418, y: 112 };
  private static readonly FRONT = { left: 42, right: 438, y: 448 };
  constructor(
    private readonly board: BoardSize,
    private readonly canvas: CanvasSize,
  ) {}
  cellSize(): number {
    const { width, height } = this.canvas;
    return Math.min(
      Math.floor((width - ProjectedPlane.BORDER) / this.board.columns),
      Math.floor((height - ProjectedPlane.BORDER) / this.board.rows),
      ProjectedPlane.MAX_CELL_SIZE,
    );
  }
  point(column: number, row: number): Coordinates {
    const depth = this.project(row / this.board.rows);
    const left = this.edge(ProjectedPlane.REAR.left, ProjectedPlane.FRONT.left, depth);
    const right = this.edge(ProjectedPlane.REAR.right, ProjectedPlane.FRONT.right, depth);
    return {
      x: left + ((right - left) * column) / this.board.columns,
      y: this.edge(ProjectedPlane.REAR.y, ProjectedPlane.FRONT.y, depth),
    };
  }
  depth(row: number): number {
    return this.project((row + 0.5) / this.board.rows);
  }
  boundary(): ProjectedCell {
    return new ProjectedCell([
      this.point(0, 0),
      this.point(this.board.columns, 0),
      this.point(this.board.columns, this.board.rows),
      this.point(0, this.board.rows),
    ]);
  }
  private edge(rear: number, front: number, depth: number): number {
    return rear + (front - rear) * depth;
  }
  private project(depth: number): number {
    return depth * (0.75 + depth * 0.25);
  }
}
export class BoardGeometry {
  private static readonly MARGIN = 48;
  private constructor(private readonly projection: ProjectedPlane) {}
  static of(board: BoardSize, canvas: CanvasSize): BoardGeometry {
    return new BoardGeometry(new ProjectedPlane(board, canvas));
  }
  margin(): number {
    return BoardGeometry.MARGIN;
  }
  cellSize(): number {
    return this.projection.cellSize();
  }
  origin(): Coordinates {
    return this.projection.point(0, 0);
  }
  cellCenter(cell: Coordinates): Coordinates {
    const center = this.projection.point(cell.x + 0.5, cell.y + 0.5);
    return { x: Math.round(center.x), y: Math.round(center.y) };
  }
  cell(cell: Coordinates): ProjectedCell {
    return new ProjectedCell([
      this.projection.point(cell.x, cell.y),
      this.projection.point(cell.x + 1, cell.y),
      this.projection.point(cell.x + 1, cell.y + 1),
      this.projection.point(cell.x, cell.y + 1),
    ]);
  }
  plane(): ProjectedCell {
    return this.projection.boundary();
  }
  actorScale(cell: Coordinates): number {
    return Math.round((1.3 + this.projection.depth(cell.y) * 0.35) * 100) / 100;
  }
  actorDepth(cell: Coordinates): number {
    return 10 + cell.y;
  }
}
