import type Phaser from "phaser";
import type { Coordinates } from "../../contracts/state";
import type { BoardGeometry } from "../layout";
import type { ProjectedCell } from "../projection/projected-cell";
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
    new ArenaBoundary(graphics, plane).paint();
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

class ArenaBoundary {
  constructor(
    private readonly graphics: Phaser.GameObjects.Graphics,
    private readonly plane: ProjectedCell,
  ) {}
  paint(): void {
    this.graphics.lineStyle(3, 0x36cfd2, 0.9);
    this.plane.outline(this.graphics);
    this.graphics.lineStyle(4, 0x75f2ee, 0.78);
    this.crown();
  }
  private crown(): void {
    const points = [0, 0.17, 0.34, 0.5, 0.66, 0.83, 1].map((across) => this.crownPoint(across));
    this.graphics.strokePoints(points as Phaser.Math.Vector2[], false, false);
  }
  private crownPoint(across: number): Coordinates {
    const point = this.plane.at(across, 0);
    const lift = 72 * across * (1 - across);
    return { x: point.x, y: point.y - lift };
  }
}
