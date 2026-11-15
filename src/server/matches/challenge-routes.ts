import { HttpMethod } from "../../core/contracts/http-method";
import { BodyLimit } from "../../core/limits/body-limit";
import { ChallengeOfferResponse, MatchResultResponse } from "../../core/responses/match";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { IdParams } from "../app/route/id-params";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import type { ChallengeService } from "./challenge/service";
import type { ReplayService } from "./replay/service";
import { ChallengeRequest, ReplayUpload } from "./requests";
import { MatchServices } from "./services";

export class ChallengeRoutes implements RouteSet {
  constructor(private readonly access: Access) {}

  routes(): readonly Endpoint[] {
    return [this.openChallenge(), this.submitReplay()];
  }

  private openChallenge() {
    return new Route({
      method: HttpMethod.POST.name,
      path: "/api/challenges",
      access: this.access.required(),
      body: new ChallengeRequest(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new ChallengeOfferResponse(),
      handle: ({ body, principal }, platform) =>
        this.challenges(platform).open({ callerId: principal, ...body }),
    });
  }

  private submitReplay() {
    return new Route({
      method: HttpMethod.POST.name,
      path: "/api/challenges/:id/replay",
      access: this.access.required(),
      ceiling: BodyLimit.REPLAY_UPLOAD,
      body: new ReplayUpload(),
      query: new ExactShape({}),
      params: new IdParams(),
      response: new MatchResultResponse(),
      handle: ({ body, params, principal }, platform) =>
        this.replays(platform).accept({
          callerId: principal,
          challengeId: params.id,
          ...body,
        }),
    });
  }

  private challenges(platform: Platform): ChallengeService {
    return new MatchServices(platform).challenges();
  }

  private replays(platform: Platform): ReplayService {
    return new MatchServices(platform).replays();
  }
}
