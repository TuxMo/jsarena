import { HttpMethod } from "../../../core/contracts/http-method";
import {
  ChallengeOfferResponse,
  MatchResultResponse,
  type PinnedRevisionShape,
} from "../../../core/responses/match";
import type { ParsedOf } from "../../../core/shape/shape";
import { Endpoint } from "../endpoint";
import { ApiPath } from "./path";
export type ChallengeOffer = ParsedOf<ChallengeOfferResponse>;
export type MatchResult = ParsedOf<MatchResultResponse>;
export type ReplayBody = {
  readonly replay: unknown;
  readonly challenger: ParsedOf<PinnedRevisionShape>;
  readonly opponent: ParsedOf<PinnedRevisionShape>;
};
export class Challenges {
  static readonly API = new Challenges(ApiPath.of("/api/challenges"));
  private static readonly REPLAY = "replay";
  constructor(private readonly path: ApiPath) {}
  offer(ownItemId: string, opponentItemId: string) {
    const body = { ownItemId, opponentItemId };
    const request = { method: HttpMethod.POST.name, path: this.path.child(), body };
    return Endpoint.withSession(request, new ChallengeOfferResponse());
  }
  submit(challengeId: string, body: ReplayBody) {
    const path = this.path.child(challengeId, Challenges.REPLAY);
    const request = { method: HttpMethod.POST.name, path, body };
    return Endpoint.withSession(request, new MatchResultResponse());
  }
}
export class Matches {
  static readonly API = new Matches(ApiPath.of("/api/matches"));
  constructor(private readonly path: ApiPath) {}
  read(matchId: string) {
    const request = { method: HttpMethod.GET.name, path: this.path.child(matchId) };
    return Endpoint.withSession(request, new MatchResultResponse());
  }
}
