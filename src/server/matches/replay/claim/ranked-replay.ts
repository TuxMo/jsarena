import { ChallengeProblem } from "../../../../core/problems/code";
import type { Outcome } from "../../../../core/rating/outcome";
import { ApiError } from "../../../problems/api-error";
import { type SubmittedReplay, SubmittedReplayShape } from "../shape/submitted-replay";
import { ReplayReading } from "./replay-reading";

export class RankedReplay {
  private constructor(
    private readonly replay: SubmittedReplay,
    private readonly scored: Outcome,
  ) {}

  static read(candidate: unknown): RankedReplay {
    const parsed = new SubmittedReplayShape().parse(candidate);
    const outcome = parsed.isAccepted() ? new ReplayReading(parsed.value()).outcome() : undefined;
    if (outcome === undefined) {
      throw ApiError.of(ChallengeProblem.REPLAY_INVALID);
    }
    return new RankedReplay(parsed.value(), outcome);
  }

  seed(): number {
    return this.replay.seed;
  }

  engineVersion(): number {
    return this.replay.engineVersion;
  }

  json(): string {
    return JSON.stringify(this.replay);
  }

  outcome(): Outcome {
    return this.scored;
  }

  winner(): string {
    return this.scored.label();
  }
}
