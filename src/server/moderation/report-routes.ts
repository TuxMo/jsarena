import { HttpMethod } from "../../core/contracts/http-method";
import { ReportResponse } from "../../core/responses/report";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import { RateEvents } from "../rate/events";
import { ReportLedger } from "./reports/ledger";
import { Reports } from "./reports/reports";
import { ReportRequest } from "./requests";
export class ReportRoutes implements RouteSet {
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.report()];
  }
  private report() {
    return new Route({
      method: HttpMethod.POST.name,
      path: "/api/reports",
      access: this.access.required(),
      body: new ReportRequest(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new ReportResponse(),
      handle: ({ body, principal }, platform) =>
        this.reports(platform).file({ ...body, reporter: principal }, platform.clock()),
    });
  }
  private reports(platform: Platform): Reports {
    const database = platform.database();
    const ids = platform.ids();
    return new Reports(new RateEvents(database, ids), new ReportLedger(database, ids));
  }
}
