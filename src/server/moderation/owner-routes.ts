import { HttpMethod } from "../../core/contracts/http-method";
import { AccountId } from "../../core/identity/account-id";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import { Rechecks } from "./rechecks";
import { RecheckRequest, TakedownRequest } from "./requests";
import { RecheckResponse, ReviewResponse, TakedownResponse } from "./responses";
import { ReportReview } from "./review";
import { Takedowns } from "./takedowns/takedowns";
export class OwnerRoutes implements RouteSet {
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.review(), this.takedown(), this.recheck()];
  }
  private review() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/owner/reports",
      access: this.access.owner(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new ReviewResponse(),
      handle: (_input, platform) => new ReportReview(platform.database()).list(),
    });
  }
  private takedown() {
    return new Route({
      method: HttpMethod.POST.name,
      path: "/api/owner/takedowns",
      access: this.access.owner(),
      body: new TakedownRequest(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new TakedownResponse(),
      handle: ({ body }, platform) =>
        new Takedowns(platform.database(), platform.ids()).decide(body, platform.clock()),
    });
  }
  private recheck() {
    return new Route({
      method: HttpMethod.POST.name,
      path: "/api/owner/rechecks",
      access: this.access.owner(),
      body: new RecheckRequest(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new RecheckResponse(),
      handle: async ({ body }, platform) => {
        const account = AccountId.parse(body.accountId);
        const marked = await new Rechecks(platform.database()).mark(account, platform.clock());
        return { marked };
      },
    });
  }
}
