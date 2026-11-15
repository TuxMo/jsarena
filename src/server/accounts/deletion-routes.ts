import { HttpMethod } from "../../core/contracts/http-method";
import { DeletionResponse } from "../../core/responses/account";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import { AccountDeletion } from "./deletion";

export class DeletionRoutes implements RouteSet {
  constructor(private readonly access: Access) {}

  routes(): readonly Endpoint[] {
    return [this.delete()];
  }

  private delete() {
    return new Route({
      method: HttpMethod.DELETE.name,
      path: "/api/me",
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new DeletionResponse(),
      handle: async ({ principal }, platform) => {
        await new AccountDeletion(platform.database()).delete(principal);
        return { deleted: true };
      },
    });
  }
}
