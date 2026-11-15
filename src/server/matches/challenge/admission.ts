import { AccessProblem, ChallengeProblem, type ProblemCode } from "../../../core/problems/code";
import { ApiError } from "../../problems/api-error";
import type { Player } from "../store/player";
import type { Matchup } from "./matchup";

export class ProposedChallenge {
  constructor(
    private readonly player: Player,
    private readonly matchup: Matchup,
  ) {}

  assertAdmitted(): void {
    this.assertCallerMayChallenge();
    this.assertBotsMayFight();
  }

  private assertCallerMayChallenge(): void {
    this.require(this.player.hasHandle(), AccessProblem.HANDLE_REQUIRED);
    this.require(this.matchup.isChallengedBy(this.player), AccessProblem.NOT_FOUND);
    this.require(!this.matchup.hasOneOwner(), ChallengeProblem.SELF_CHALLENGE);
  }

  private assertBotsMayFight(): void {
    const active = this.player.isActive() && this.matchup.ownersAreActive();
    this.require(active, AccessProblem.ACCOUNT_UNAVAILABLE);
    this.require(this.matchup.arePublic(), ChallengeProblem.NOT_PUBLIC);
    this.require(this.matchup.areListed(), ChallengeProblem.NOT_ON_LADDER);
  }

  private require(holds: boolean, problem: ProblemCode): void {
    if (!holds) {
      throw ApiError.of(problem);
    }
  }
}
