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
    new MasonryHighlights(this.graphics).paint();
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

class MasonryHighlights {
  private static readonly COLOR = 0x89759f;
  private static readonly STONES = [
    [53, 101, 94, 119, 84, 174, 43, 158],
    [42, 164, 83, 180, 72, 243, 30, 229],
    [29, 236, 70, 250, 58, 321, 17, 310],
    [16, 318, 57, 329, 43, 407, 4, 400],
    [386, 119, 427, 101, 437, 158, 396, 174],
    [397, 180, 438, 164, 450, 229, 408, 243],
    [410, 250, 451, 236, 463, 310, 422, 321],
    [423, 329, 464, 318, 476, 400, 437, 407],
    [2, 453, 78, 449, 70, 468, 0, 474],
    [82, 449, 166, 448, 160, 470, 72, 468],
    [314, 448, 398, 449, 408, 468, 320, 470],
    [402, 449, 478, 453, 480, 474, 410, 468],
  ] as const;
  constructor(private readonly graphics: Phaser.GameObjects.Graphics) {}
  paint(): void {
    this.graphics.fillStyle(MasonryHighlights.COLOR, 0.72);
    for (const stone of MasonryHighlights.STONES) {
      this.graphics.fillPoints(this.points(stone), true);
    }
  }
  private points(stone: readonly number[]): Phaser.Math.Vector2[] {
    return [0, 2, 4, 6].map((index) => ({
      x: stone[index],
      y: stone[index + 1],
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
