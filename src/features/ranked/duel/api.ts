import type { ApiClient } from "../../../app/api/client";
import {
  type ChallengeOffer,
  Challenges,
  type MatchResult,
  type ReplayBody,
} from "../../../app/api/endpoints/challenges";
import type { Outcome } from "../../../app/api/outcome";

export class RankedApi {
  constructor(private readonly client: ApiClient) {}

  challenge(ownItemId: string, opponentItemId: string): Promise<Outcome<ChallengeOffer>> {
    return this.client.call(Challenges.API.offer(ownItemId, opponentItemId));
  }

  submit(challengeId: string, body: ReplayBody): Promise<Outcome<MatchResult>> {
    return this.client.call(Challenges.API.submit(challengeId, body));
  }
}
