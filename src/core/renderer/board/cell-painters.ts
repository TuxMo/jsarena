import Phaser from "phaser";
import { CellKind, type CellKindName, type Coordinates } from "../../contracts/state";
import { ProjectedCell } from "../projection/projected-cell";
import { ExitPainter } from "./exit-painter";

type Graphics = Phaser.GameObjects.Graphics;
interface CellPainter {
  readonly kind: CellKindName;
  paint(graphics: Graphics, square: ProjectedCell): void;
}
class FloorPainter implements CellPainter {
  private static readonly COLOR = 0x14223a;
  private static readonly LIGHT = 0x182b49;
  private static readonly SHADE = 0x0d1728;
  readonly kind = CellKind.FLOOR.name;
  paint(graphics: Graphics, square: ProjectedCell): void {
    square.fill(graphics, FloorPainter.LIGHT, 0.78);
    const center = square.inset(2);
    center.fill(graphics, FloorPainter.COLOR);
    this.shade(graphics, center);
  }
  private shade(graphics: Graphics, square: ProjectedCell): void {
    const face = new ProjectedCell([
      square.at(0, 0.62),
      square.at(1, 0.62),
      square.at(1, 1),
      square.at(0, 1),
    ]);
    face.fill(graphics, FloorPainter.SHADE);
  }
}
class WallPainter implements CellPainter {
  private static readonly TOP = 0x6b5b83;
  private static readonly FRONT = 0x332a49;
  private static readonly MORTAR = 0x2b2440;
  private static readonly HEIGHT = 12;
  readonly kind = CellKind.WALL.name;
  paint(graphics: Graphics, square: ProjectedCell): void {
    const top = this.top(square);
    this.front(graphics, square, top);
    top.fill(graphics, WallPainter.TOP);
    graphics.lineStyle(2, WallPainter.MORTAR);
    this.mortar(graphics, top);
  }
  private front(graphics: Graphics, ground: ProjectedCell, top: ProjectedCell): void {
    graphics.fillStyle(WallPainter.FRONT);
    const points = [top.at(0, 1), top.at(1, 1), ground.at(1, 1), ground.at(0, 1)];
    graphics.fillPoints(
      points.map(({ x, y }) => new Phaser.Math.Vector2(x, y)),
      true,
    );
  }
  private top(square: ProjectedCell): ProjectedCell {
    return new ProjectedCell([
      this.raised(square, 0, 0),
      this.raised(square, 1, 0),
      this.raised(square, 1, 1),
      this.raised(square, 0, 1),
    ]);
  }
  private raised(square: ProjectedCell, across: number, down: number): Coordinates {
    const point = square.at(across, down);
    return { x: point.x, y: point.y - WallPainter.HEIGHT };
  }
  private mortar(graphics: Graphics, square: ProjectedCell): void {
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
  paint(graphics: Graphics, square: ProjectedCell): void {
    square.fill(graphics, TrapPainter.COLOR);
    graphics.fillStyle(TrapPainter.SPIKE);
    for (const across of TrapPainter.SPIKE_OFFSETS) {
      this.spike(graphics, square, across);
    }
  }
  private spike(graphics: Graphics, square: ProjectedCell, across: number): void {
    const base = square.at(across, 0.75);
    const tip = square.at(across, 0.3);
    const half = square.width() * 0.1;
    graphics.fillTriangle(base.x - half, base.y, tip.x, tip.y, base.x + half, base.y);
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
  paint(kind: CellKindName, graphics: Graphics, square: ProjectedCell): void {
    const [match] = this.members.filter((member) => member.kind === kind);
    (match as CellPainter).paint(graphics, square);
  }
}
