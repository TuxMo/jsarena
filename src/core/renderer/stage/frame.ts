import type Phaser from "phaser";
import type { BoardGeometry } from "../layout";
import { ArenaMasonry, MasonryPolygons } from "./masonry";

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
    new ArenaMasonry(graphics, new MasonryPolygons(plane)).paint();
    graphics.lineStyle(4, 0x6d3f7d);
    plane.line(graphics, plane.at(0, 1), plane.at(1, 1));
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
