import { VerificationState } from "../../../core/ranked/verification";
import type { AcceptedMatch } from "../acceptance/accepted-match";
import type { MatchResult } from "../store/match-result";
import type { Attempt } from "./attempt";
import type { ReplayCommit } from "./commit";
import type { ReplayScoring } from "./scoring";

export class ReplaySettlement {
  constructor(
    private readonly scoring: ReplayScoring,
    private readonly commit: ReplayCommit,
  ) {}

  async settle(attempt: Attempt): Promise<MatchResult> {
    const match = await this.scoring.scored(attempt);
    await this.commit.commit(match, attempt);
    return this.resultOf(match);
  }

  private resultOf(match: AcceptedMatch): MatchResult {
    const { delta } = match.challenger;
    return {
      matchId: match.matchId,
      verification: VerificationState.SUBMITTED.name,
      winner: match.winner,
      engineVersion: match.engineVersion,
      challengerDelta: delta,
    };
  }
}
