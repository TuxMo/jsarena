import type { RatingChange } from "./rating-change";
export class RatingExchange {
  constructor(private readonly challengerChange: RatingChange) {}
  forChallenger(): RatingChange {
    return this.challengerChange;
  }
  forOpponent(): RatingChange {
    return this.challengerChange.negated();
  }
}
