import type Phaser from "phaser";
import { CellKind, type Coordinates } from "../../contracts/state";
import type { ProjectedCell } from "../projection/projected-cell";

type Graphics = Phaser.GameObjects.Graphics;
export class ExitPainter {
  private static readonly COLOR = 0x1d3b30;
  private static readonly PORTAL = 0x75f2ee;
  private static readonly STONE = 0x6b5b83;
  readonly kind = CellKind.EXIT.name;
  paint(graphics: Graphics, square: ProjectedCell): void {
    square.fill(graphics, ExitPainter.COLOR);
    this.glow(graphics, square);
    this.portal(graphics, square);
  }
  private glow(graphics: Graphics, square: ProjectedCell): void {
    const center = square.at(0.5, 0.68);
    const width = square.width();
    graphics.fillStyle(ExitPainter.PORTAL, 0.35);
    graphics.fillEllipse(center.x, center.y, width * 0.9, width * 0.28);
  }
  private portal(graphics: Graphics, square: ProjectedCell): void {
    const center = square.at(0.5, 0.7);
    const width = square.width();
    this.shell(graphics, center, width);
    this.core(graphics, center, width);
  }
  private shell(graphics: Graphics, center: Coordinates, width: number): void {
    const corner = { x: center.x - width * 0.28, y: center.y - width * 0.85 };
    graphics.fillStyle(ExitPainter.STONE);
    graphics.fillRect(corner.x, corner.y, width * 0.56, width * 0.85);
    graphics.lineStyle(3, ExitPainter.PORTAL);
    graphics.strokeRect(center.x - width * 0.21, center.y - width * 0.7, width * 0.42, width * 0.7);
  }
  private core(graphics: Graphics, center: Coordinates, width: number): void {
    graphics.fillStyle(ExitPainter.PORTAL, 0.85);
    graphics.fillCircle(center.x, center.y - width * 0.35, width * 0.1);
    graphics.fillTriangle(
      center.x,
      center.y - width * 0.62,
      center.x - width * 0.09,
      center.y - width * 0.42,
      center.x + width * 0.09,
      center.y - width * 0.42,
    );
  }
}
