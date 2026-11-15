import type { MatchResult } from "../../../app/api/endpoints/challenges";
import { ApiFailure } from "../../../app/api/failure";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import { ChallengeProblem } from "../../../core/problems/code";
import type { Replay } from "../../../core/replay/record";
export type Played = Replay<DuelVerdict>;
export type OutcomeViews<Shown> = {
  readonly refused: (failure: ApiFailure) => Shown;
  readonly recorded: (replay: Played, result: MatchResult) => Shown;
  readonly local: (replay: Played, failure: ApiFailure) => Shown;
};
export interface ChallengeOutcome {
  show<Shown>(views: OutcomeViews<Shown>): Shown;
}
export class Refused implements ChallengeOutcome {
  static notPublic(): Refused {
    return new Refused(ApiFailure.of(ChallengeProblem.NOT_PUBLIC.name));
  }

  readonly #failure: ApiFailure;
  constructor(failure: ApiFailure) {
    this.#failure = failure;
  }
  show<Shown>(views: OutcomeViews<Shown>): Shown {
    return views.refused(this.#failure);
  }
}
export class Recorded implements ChallengeOutcome {
  readonly #replay: Played;
  readonly #result: MatchResult;
  constructor(replay: Played, result: MatchResult) {
    this.#replay = replay;
    this.#result = result;
  }
  show<Shown>(views: OutcomeViews<Shown>): Shown {
    return views.recorded(this.#replay, this.#result);
  }
}
export class LocalResult implements ChallengeOutcome {
  readonly #replay: Played;
  readonly #failure: ApiFailure;
  constructor(replay: Played, failure: ApiFailure) {
    this.#replay = replay;
    this.#failure = failure;
  }
  show<Shown>(views: OutcomeViews<Shown>): Shown {
    return views.local(this.#replay, this.#failure);
  }
}
