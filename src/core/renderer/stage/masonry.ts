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
    new MasonryStones(this.graphics).paint();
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

class MasonryStones {
  private static readonly HIGHLIGHT = 0x514363;
  private static readonly SHADOW = 0x211a30;
  private static readonly STONES = [
    [50, 102, 62, 112, 59, 175, 44, 161],
    [43, 166, 59, 180, 55, 248, 33, 233],
    [32, 239, 55, 254, 51, 327, 19, 311],
    [18, 318, 50, 334, 45, 416, 5, 399],
    [418, 112, 430, 102, 436, 161, 421, 175],
    [421, 180, 437, 166, 447, 233, 425, 248],
    [425, 254, 448, 239, 461, 311, 429, 327],
    [430, 334, 462, 318, 475, 399, 435, 416],
    [2, 454, 82, 449, 78, 470, 0, 477],
    [84, 449, 164, 448, 162, 470, 80, 470],
    [166, 448, 238, 448, 238, 470, 164, 470],
    [242, 448, 314, 448, 316, 470, 242, 470],
    [316, 448, 396, 449, 400, 470, 318, 470],
    [398, 449, 478, 454, 480, 477, 402, 470],
  ] as const;
  constructor(private readonly graphics: Phaser.GameObjects.Graphics) {}
  paint(): void {
    this.paintColor(MasonryStones.SHADOW, 6);
    this.paintColor(MasonryStones.HIGHLIGHT, 0);
  }
  private paintColor(color: number, offset: number): void {
    this.graphics.fillStyle(color, 0.9);
    for (const stone of MasonryStones.STONES) {
      this.graphics.fillPoints(this.points(stone, offset), true);
    }
  }
  private points(stone: readonly number[], offset: number): Phaser.Math.Vector2[] {
    return [0, 2, 4, 6].map((index) => ({
      x: stone[index],
      y: (stone[index + 1] as number) + offset,
    })) as Phaser.Math.Vector2[];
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
