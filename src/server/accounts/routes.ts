import { HttpMethod } from "../../core/contracts/http-method";
import { HandleResponse, ProfileResponse } from "../../core/responses/account";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import { RateEvents } from "../rate/events";
import { AccountRepository } from "./repository";
import { AccountService } from "./service";
import { HandleRequest } from "./shapes";

export class AccountRoutes implements RouteSet {
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.me(), this.handle()];
  }
  private me() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/me",
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new ProfileResponse(),
      handle: async ({ principal }, platform) => this.service(platform).profile(principal),
    });
  }
  private handle() {
    return new Route({
      method: HttpMethod.PUT.name,
      path: "/api/me/handle",
      access: this.access.required(),
      body: new HandleRequest(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new HandleResponse(),
      handle: async ({ body, principal }, platform) =>
        this.service(platform).changeHandle(principal, body.handle, platform.clock()),
    });
  }
  private service(platform: Platform): AccountService {
    const database = platform.database();
    const rates = new RateEvents(database, platform.ids());
    return new AccountService(new AccountRepository(database), rates);
  }
}
