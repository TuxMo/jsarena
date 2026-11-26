import type Phaser from "phaser";
import type { Coordinates } from "../../contracts/state";

type Graphics = Phaser.GameObjects.Graphics;
export class ProjectedCell {
  constructor(private readonly corners: readonly Coordinates[]) {}
  at(across: number, down: number): Coordinates {
    const left = this.between(this.corner(0), this.corner(3), down);
    const right = this.between(this.corner(1), this.corner(2), down);
    return this.between(left, right, across);
  }
  width(): number {
    return Math.round(this.at(1, 0).x - this.at(0, 0).x);
  }
  inset(pixels: number): ProjectedCell {
    const fraction = pixels / this.width();
    return new ProjectedCell(this.insetCorners(fraction));
  }
  fill(graphics: Graphics, color: number, alpha = 1): void {
    graphics.fillStyle(color, alpha);
    graphics.fillPoints(this.vectors(), true);
  }
  outline(graphics: Graphics): void {
    graphics.strokePoints(this.vectors(), true, true);
  }
  line(graphics: Graphics, from: Coordinates, to: Coordinates): void {
    graphics.lineBetween(from.x, from.y, to.x, to.y);
  }
  cross(graphics: Graphics): void {
    const center = this.at(0.5, 0.5);
    this.line(graphics, this.at(0, 0), center);
    this.line(graphics, this.at(1, 0), center);
    this.line(graphics, this.at(1, 1), center);
    this.line(graphics, this.at(0, 1), center);
  }
  private insetCorners(fraction: number): Coordinates[] {
    return [
      this.at(fraction, fraction),
      this.at(1 - fraction, fraction),
      this.at(1 - fraction, 1 - fraction),
      this.at(fraction, 1 - fraction),
    ];
  }
  private between(from: Coordinates, to: Coordinates, amount: number): Coordinates {
    return { x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount };
  }
  private corner(index: number): Coordinates {
    return this.corners[index] as Coordinates;
  }
  private vectors(): Phaser.Math.Vector2[] {
    return this.corners as Phaser.Math.Vector2[];
  }
}
