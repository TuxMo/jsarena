import { HttpMethod } from "../../core/contracts/http-method";
import { MatchResultResponse } from "../../core/responses/match";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { IdParams } from "../app/route/id-params";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import { MatchServices } from "./services";
import type { MatchResults } from "./store/match-results";

export class ResultRoutes implements RouteSet {
  constructor(private readonly access: Access) {}

  routes(): readonly Endpoint[] {
    return [this.readMatch()];
  }

  private readMatch() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/matches/:id",
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new IdParams(),
      response: new MatchResultResponse(),
      handle: ({ params, principal }, platform) =>
        this.results(platform).find(params.id, principal),
    });
  }

  private results(platform: Platform): MatchResults {
    return new MatchServices(platform).results();
  }
}
