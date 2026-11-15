import { Rating } from "../../../core/rating/rating";
import type { IdSource } from "../../platform/id-source";
import type { AcceptedMatch } from "../acceptance/accepted-match";
import type { Bots } from "../store/bots";
import type { Attempt } from "./attempt";

export class ReplayScoring {
  constructor(
    private readonly bots: Bots,
    private readonly ids: IdSource,
  ) {}

  async scored(attempt: Attempt): Promise<AcceptedMatch> {
    const { challenger, opponent } = attempt.pinned();
    const challengerRating = Rating.of(await this.bots.ratingOf(challenger));
    const opponentRating = Rating.of(await this.bots.ratingOf(opponent));
    const exchange = challengerRating.settle(opponentRating, attempt.outcome());
    return attempt.accepted(this.ids.newId(), exchange);
  }
}
