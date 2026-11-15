import type { ChallengeRecord, LadderSides, RankedChallenge } from "../../../core/ranked/challenge";
import type { PinnedFields } from "../../../core/ranked/pinned-revision";
import type { Outcome } from "../../../core/rating/outcome";
import { PairKey } from "../../../core/rating/pair-limit";
import type { RatingChange } from "../../../core/rating/rating-change";
import type { RatingExchange } from "../../../core/rating/rating-exchange";
import type { AcceptedMatch, Settlement } from "../acceptance/accepted-match";
import type { Claim } from "./claim/claim";

export class Attempt {
  constructor(
    private readonly challenge: RankedChallenge,
    private readonly claim: Claim,
  ) {}

  assertReplayable(sides: LadderSides): void {
    this.challenge.assertReplayable(this.claim.submission(), sides);
  }

  pinned(): ChallengeRecord["pinned"] {
    const { pinned } = this.challenge.record();
    return pinned;
  }

  challengeId(): string {
    const { id } = this.challenge.record();
    return id;
  }

  pairKey(): PairKey {
    const { challenger, opponent } = this.pinned();
    return PairKey.between(challenger.itemId, opponent.itemId);
  }

  now(): number {
    return this.claim.now();
  }

  outcome(): Outcome {
    return this.claim.outcome();
  }

  accepted(matchId: string, exchange: RatingExchange): AcceptedMatch {
    const { challenger, opponent } = this.pinned();
    return {
      ...this.claim.stored(),
      matchId,
      challengeId: this.challengeId(),
      challenger: this.settlement(challenger, exchange.forChallenger()),
      opponent: this.settlement(opponent, exchange.forOpponent()),
    };
  }

  private settlement(pin: PinnedFields, change: RatingChange): Settlement {
    return { ...pin, delta: change.amount() };
  }
}
