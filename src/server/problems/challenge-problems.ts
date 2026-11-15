import { ChallengeProblem, ReplayProblem } from "../../core/problems/code";
import { Problem, type ProblemFamily } from "./problem";
import { HttpStatus } from "./status";
export class ChallengeProblems implements ProblemFamily {
  problems(): readonly Problem[] {
    return [...this.challenging(), ...this.replaying()];
  }
  private challenging(): Problem[] {
    return [
      new Problem(ChallengeProblem.PAIR_LIMIT, HttpStatus.TOO_MANY_REQUESTS),
      new Problem(ChallengeProblem.NOT_PUBLIC, HttpStatus.FORBIDDEN),
      new Problem(ChallengeProblem.NOT_ON_LADDER, HttpStatus.CONFLICT),
      new Problem(ChallengeProblem.SELF_CHALLENGE, HttpStatus.FORBIDDEN),
      new Problem(ChallengeProblem.REPLAY_INVALID, HttpStatus.BAD_REQUEST),
    ];
  }
  private replaying(): Problem[] {
    return [
      new Problem(ReplayProblem.SEED_INVALID, HttpStatus.FORBIDDEN),
      new Problem(ReplayProblem.SEED_USED, HttpStatus.CONFLICT),
      new Problem(ReplayProblem.EXPIRED, HttpStatus.GONE),
      new Problem(ReplayProblem.MISMATCH, HttpStatus.CONFLICT),
      new Problem(ReplayProblem.SUPERSEDED, HttpStatus.CONFLICT),
    ];
  }
}
