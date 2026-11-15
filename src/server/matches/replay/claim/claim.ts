import type { ReplaySubmission } from "../../../../core/ranked/challenge";
import type { Outcome } from "../../../../core/rating/outcome";
import type { ReplayRequest } from "../request";
import { ReplayPins } from "./pins";
import { RankedReplay } from "./ranked-replay";

export class Claim {
  constructor(
    private readonly filed: ReplaySubmission,
    private readonly ranked: RankedReplay,
  ) {}

  static of(request: ReplayRequest, now: number): Claim {
    const { callerId, replay, challenger, opponent } = request;
    const ranked = RankedReplay.read(replay);
    const pinned = new ReplayPins(challenger, opponent).pinning();
    return new Claim({ callerId: callerId.value(), seed: ranked.seed(), pinned, now }, ranked);
  }

  submission(): ReplaySubmission {
    return this.filed;
  }

  now(): number {
    return this.filed.now;
  }

  outcome(): Outcome {
    return this.ranked.outcome();
  }

  stored() {
    return {
      engineVersion: this.ranked.engineVersion(),
      replayJson: this.ranked.json(),
      winner: this.ranked.winner(),
      acceptedAt: this.filed.now,
    };
  }
}
