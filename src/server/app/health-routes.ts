import { HttpMethod } from "../../core/contracts/http-method";
import { LiteralShape } from "../../core/shape/collections";
import { ExactShape } from "../../core/shape/exact";
import { NumberBounds, NumberShape } from "../../core/shape/numbers";
import type { Access } from "./access/access";
import type { Endpoint } from "./endpoints";
import { HealthProbe } from "./health-probe";
import { NoBodyShape } from "./route/empty-input";
import { Route } from "./route/route";
import type { RouteSet } from "./route-set";
export class HealthRoutes implements RouteSet {
  private static readonly REACHABLE = 1;
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.health()];
  }
  private health() {
    const reachable = NumberBounds.between(HealthRoutes.REACHABLE, HealthRoutes.REACHABLE);
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/health",
      access: this.access.open(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new ExactShape({
        status: new LiteralShape("ok"),
        database: new NumberShape(reachable),
      }),
      handle: async (_input, platform) => new HealthProbe(platform.environment()).check(),
    });
  }
}
