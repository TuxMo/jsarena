import type Phaser from "phaser";
import type { BoardGeometry } from "../layout";
import { ProjectedCell } from "../projection/projected-cell";

export class ArenaFrame {
  private static readonly FOREGROUND_DEPTH = 100;
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly geometry: BoardGeometry,
  ) {}
  paintRear(): void {
    const graphics = this.graphics();
    const plane = this.geometry.plane();
    plane.fill(graphics, 0x11182a);
    graphics.lineStyle(3, 0x36cfd2, 0.9);
    plane.outline(graphics);
  }
  paintForeground(): void {
    const graphics = this.foreground();
    const plane = this.geometry.plane();
    this.masonry(graphics, plane);
    graphics.lineStyle(4, 0x6d3f7d);
    plane.line(graphics, plane.at(0, 1), plane.at(1, 1));
  }
  private masonry(graphics: Phaser.GameObjects.Graphics, plane: ProjectedCell): void {
    const face = new ProjectedCell([
      plane.at(0, 1),
      plane.at(1, 1),
      { x: 480, y: 480 },
      { x: 0, y: 480 },
    ]);
    face.fill(graphics, 0x171020, 0.28);
  }
  private foreground(): Phaser.GameObjects.Graphics {
    const graphics = this.graphics();
    return graphics.setDepth(ArenaFrame.FOREGROUND_DEPTH);
  }
  private graphics(): Phaser.GameObjects.Graphics {
    const { add } = this.scene;
    return add.graphics();
  }
}
