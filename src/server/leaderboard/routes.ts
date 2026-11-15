import { HttpMethod } from "../../core/contracts/http-method";
import { LeaderboardResponse } from "../../core/responses/leaderboard";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import { LadderPages } from "../ladder/pages";
import { LadderStandings } from "../ladder/standings";
import { Leaderboard } from "./leaderboard";
import { LeaderboardQueryShape } from "./shapes";
export class LeaderboardRoutes implements RouteSet {
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.leaderboard()];
  }
  private leaderboard() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/leaderboard",
      access: this.access.optional(),
      body: new NoBodyShape(),
      query: new LeaderboardQueryShape(),
      params: new ExactShape({}),
      response: new LeaderboardResponse(),
      async handle({ query, principal }, platform) {
        const database = platform.database();
        const request = { after: query.after, playerId: principal };
        return new Leaderboard(new LadderPages(database), new LadderStandings(database)).read(
          request,
        );
      },
    });
  }
}
