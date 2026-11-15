import type Phaser from "phaser";
import type { Coordinates } from "../../contracts/state";

type Graphics = Phaser.GameObjects.Graphics;
export class Square {
  constructor(
    private readonly origin: Coordinates,
    private readonly size: number,
  ) {}
  at(across: number, down: number): Coordinates {
    return { x: this.origin.x + this.size * across, y: this.origin.y + this.size * down };
  }
  scaled(fraction: number): number {
    return this.size * fraction;
  }
  inset(margin: number): Square {
    const corner = { x: this.origin.x + margin, y: this.origin.y + margin };
    return new Square(corner, this.size - margin * 2);
  }
  fill(graphics: Graphics, color: number): void {
    graphics.fillStyle(color);
    graphics.fillRect(this.origin.x, this.origin.y, this.size, this.size);
  }
  outline(graphics: Graphics): void {
    graphics.strokeRect(this.origin.x, this.origin.y, this.size, this.size);
  }
  line(graphics: Graphics, from: Coordinates, to: Coordinates): void {
    graphics.lineBetween(from.x, from.y, to.x, to.y);
  }
  cross(graphics: Graphics): void {
    this.line(graphics, this.at(0, 0), this.at(1, 1));
    this.line(graphics, this.at(1, 0), this.at(0, 1));
  }
}
