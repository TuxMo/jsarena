import { ReplayProblem } from "../../../core/problems/code";
import type { Clock } from "../../platform/clock";
import { ApiError } from "../../problems/api-error";
import type { Challenges } from "../store/challenges";
import { Attempt } from "./attempt";
import { Claim } from "./claim/claim";
import type { ReplayRequest } from "./request";

export class ReplayAttempts {
  constructor(
    private readonly challenges: Challenges,
    private readonly clock: Clock,
  ) {}

  async attemptFor(request: ReplayRequest): Promise<Attempt> {
    const challenge = await this.challenges.issuedTo(request.challengeId, request.callerId);
    if (challenge === undefined) {
      throw ApiError.of(ReplayProblem.SEED_INVALID);
    }
    return new Attempt(challenge, Claim.of(request, this.clock.now()));
  }
}
