import type Phaser from "phaser";
import type { ProjectedCell } from "../projection/projected-cell";

export class ArenaMasonry {
  private static readonly EDGE = 0x6d5b83;
  private static readonly STONE = 0x332a49;
  constructor(
    private readonly graphics: Phaser.GameObjects.Graphics,
    private readonly polygons: MasonryPolygons,
  ) {}

  paint(): void {
    this.fill();
    this.stroke();
  }

  private fill(): void {
    this.graphics.fillStyle(ArenaMasonry.STONE, 0.98);
    this.graphics.fillPoints(this.polygons.left(), true);
    this.graphics.fillPoints(this.polygons.right(), true);
    this.graphics.fillPoints(this.polygons.front(), true);
  }

  private stroke(): void {
    this.graphics.lineStyle(3, ArenaMasonry.EDGE, 0.95);
    this.graphics.strokePoints(this.polygons.left(), true, true);
    this.graphics.strokePoints(this.polygons.right(), true, true);
    this.graphics.strokePoints(this.polygons.front(), true, true);
  }
}

export class MasonryPolygons {
  private static readonly SIDE = 480;
  private static readonly REAR_Y = 94;
  private static readonly REAR_MARGIN = 52;
  constructor(private readonly plane: ProjectedCell) {}
  left(): Phaser.Math.Vector2[] {
    const side = MasonryPolygons.SIDE;
    return [
      this.plane.at(0, 0),
      this.plane.at(0, 1),
      { x: 0, y: side },
      { x: MasonryPolygons.REAR_MARGIN, y: MasonryPolygons.REAR_Y },
    ] as Phaser.Math.Vector2[];
  }
  right(): Phaser.Math.Vector2[] {
    const side = MasonryPolygons.SIDE;
    return [
      this.plane.at(1, 0),
      { x: side - MasonryPolygons.REAR_MARGIN, y: MasonryPolygons.REAR_Y },
      { x: side, y: side },
      this.plane.at(1, 1),
    ] as Phaser.Math.Vector2[];
  }
  front(): Phaser.Math.Vector2[] {
    const side = MasonryPolygons.SIDE;
    return [
      this.plane.at(0, 1),
      this.plane.at(1, 1),
      { x: side, y: side },
      { x: 0, y: side },
    ] as Phaser.Math.Vector2[];
  }
}
