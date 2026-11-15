import type Phaser from "phaser";
import { CellKind, type CellKindName } from "../../contracts/state";
import type { Square } from "./square";

type Graphics = Phaser.GameObjects.Graphics;
interface CellPainter {
  readonly kind: CellKindName;
  paint(graphics: Graphics, square: Square): void;
}
class FloorPainter implements CellPainter {
  private static readonly COLOR = 0x221c33;
  readonly kind = CellKind.FLOOR.name;
  paint(graphics: Graphics, square: Square): void {
    square.fill(graphics, FloorPainter.COLOR);
  }
}
class WallPainter implements CellPainter {
  private static readonly COLOR = 0x4a4064;
  private static readonly MORTAR = 0x2b2440;
  readonly kind = CellKind.WALL.name;
  paint(graphics: Graphics, square: Square): void {
    square.fill(graphics, WallPainter.COLOR);
    graphics.lineStyle(2, WallPainter.MORTAR);
    this.mortar(graphics, square);
  }
  private mortar(graphics: Graphics, square: Square): void {
    square.line(graphics, square.at(0, 0.5), square.at(1, 0.5));
    square.line(graphics, square.at(0.5, 0), square.at(0.5, 0.5));
    square.line(graphics, square.at(0.25, 0.5), square.at(0.25, 1));
  }
}
class TrapPainter implements CellPainter {
  private static readonly COLOR = 0x3d1f2e;
  private static readonly SPIKE = 0xff6b6b;
  private static readonly SPIKE_OFFSETS = [0.2, 0.5, 0.8];
  readonly kind = CellKind.TRAP.name;
  paint(graphics: Graphics, square: Square): void {
    square.fill(graphics, TrapPainter.COLOR);
    graphics.fillStyle(TrapPainter.SPIKE);
    for (const across of TrapPainter.SPIKE_OFFSETS) {
      this.spike(graphics, square, across);
    }
  }
  private spike(graphics: Graphics, square: Square, across: number): void {
    const base = square.at(across, 0.75);
    const tip = square.at(across, 0.3);
    const half = square.scaled(0.1);
    graphics.fillTriangle(base.x - half, base.y, tip.x, tip.y, base.x + half, base.y);
  }
}
class ExitPainter implements CellPainter {
  private static readonly COLOR = 0x1d3b30;
  private static readonly DOOR = 0x3ddc84;
  readonly kind = CellKind.EXIT.name;
  paint(graphics: Graphics, square: Square): void {
    square.fill(graphics, ExitPainter.COLOR);
    this.frame(graphics, square);
    this.knob(graphics, square);
  }
  private frame(graphics: Graphics, square: Square): void {
    const corner = square.at(0.3, 0.25);
    graphics.lineStyle(3, ExitPainter.DOOR);
    graphics.strokeRect(corner.x, corner.y, square.scaled(0.4), square.scaled(0.6));
  }
  private knob(graphics: Graphics, square: Square): void {
    const center = square.at(0.62, 0.58);
    graphics.fillStyle(ExitPainter.DOOR);
    graphics.fillCircle(center.x, center.y, square.scaled(0.04));
  }
}
export class CellPainters {
  static readonly ALL = new CellPainters([
    new FloorPainter(),
    new WallPainter(),
    new TrapPainter(),
    new ExitPainter(),
  ]);
  private constructor(private readonly members: readonly CellPainter[]) {}
  paint(kind: CellKindName, graphics: Graphics, square: Square): void {
    const [match] = this.members.filter((member) => member.kind === kind);
    (match as CellPainter).paint(graphics, square);
  }
}
