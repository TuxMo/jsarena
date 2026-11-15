import { IntegerShape, NumberBounds } from "../shape/numbers";
import type { ParseResult } from "../shape/result";
export class RatingChange {
  static readonly LIMIT = new RatingChange(32);
  private readonly points: number;
  constructor(points: number) {
    this.points = points === 0 ? 0 : points;
  }
  negated(): RatingChange {
    return new RatingChange(-this.points);
  }
  amount(): number {
    return this.points;
  }
}
export class RatingChangeShape {
  private readonly shape: IntegerShape;
  constructor() {
    const largest = RatingChange.LIMIT.amount();
    this.shape = new IntegerShape(NumberBounds.between(-largest, largest));
  }
  parse(candidate: unknown): ParseResult<number> {
    return this.shape.parse(candidate);
  }
}
