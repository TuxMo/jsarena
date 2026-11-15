import { NumberBounds, NumberShape } from "../shape/numbers";
import type { ParseResult } from "../shape/result";
import type { Outcome } from "./outcome";
import { RatingChange } from "./rating-change";
import { RatingExchange } from "./rating-exchange";

export class Rating {
  private static readonly INVALID_MESSAGE = "Rating points are not valid.";
  private static readonly SCALE = 400;
  static readonly START = new Rating(1200);
  private constructor(private readonly points: number) {}
  static of(points: number): Rating {
    if (!new RatingShape().accepts(points)) {
      throw new RangeError(Rating.INVALID_MESSAGE);
    }
    return new Rating(points);
  }
  settle(opponent: Rating, outcome: Outcome): RatingExchange {
    const shortfall = outcome.scoreAgainst(this.expectedAgainst(opponent));
    const points = Math.round(RatingChange.LIMIT.amount() * shortfall);
    return new RatingExchange(new RatingChange(points));
  }
  value(): number {
    return this.points;
  }
  private expectedAgainst(opponent: Rating): number {
    return 1 / (1 + 10 ** ((opponent.points - this.points) / Rating.SCALE));
  }
}
export class RatingShape {
  private static readonly LARGEST_POINTS = 1_000_000;
  private readonly shape = new NumberShape(
    NumberBounds.between(-RatingShape.LARGEST_POINTS, RatingShape.LARGEST_POINTS),
  );
  parse(candidate: unknown): ParseResult<number> {
    return this.shape.parse(candidate);
  }
  accepts(candidate: unknown): boolean {
    return this.parse(candidate).isAccepted();
  }
}
