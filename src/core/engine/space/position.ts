import { type DirectionName, Directions } from "../../contracts/action";
import type { Coordinates } from "../../contracts/state";
export class Position {
  private constructor(private readonly at: Coordinates) {}
  static of(at: Coordinates): Position {
    return new Position(at);
  }
  stepped(direction: DirectionName): Position {
    const offset = Directions.ALL.offsetOf(direction);
    return Position.of({ x: this.at.x + offset.x, y: this.at.y + offset.y });
  }
  distanceTo(other: Position): number {
    return Math.abs(this.x() - other.x()) + Math.abs(this.y() - other.y());
  }
  equals(other: Position): boolean {
    return this.x() === other.x() && this.y() === other.y();
  }
  coordinates(): Coordinates {
    return this.at;
  }
  private x(): number {
    return this.at.x;
  }
  private y(): number {
    return this.at.y;
  }
}
