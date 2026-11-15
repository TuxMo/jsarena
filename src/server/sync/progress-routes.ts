import { HttpMethod } from "../../core/contracts/http-method";
import {
  ProgressFields,
  ProgressPageResponse,
  ProgressRecordShape,
} from "../../core/responses/sync";
import { ExactShape } from "../../core/shape/exact";
import { ProgressKeyShape } from "../../core/versions/progress-key";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import type { ProgressService } from "./progress/service";
import { SyncServices } from "./services";
import { CursorQueryShape } from "./shapes";

export class ProgressRoutes implements RouteSet {
  constructor(private readonly access: Access) {}

  routes(): readonly Endpoint[] {
    return [this.list(), this.put()];
  }

  private list() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/sync/progress",
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new CursorQueryShape(new ProgressKeyShape()),
      params: new ExactShape({}),
      response: new ProgressPageResponse(),
      handle: async ({ query, principal }, platform) => {
        const page = await this.service(platform).page(principal, query.cursor);
        return page.record();
      },
    });
  }

  private put() {
    return new Route({
      method: HttpMethod.PUT.name,
      path: "/api/progress/:key",
      access: this.access.required(),
      body: new ExactShape(new ProgressFields().fields()),
      query: new ExactShape({}),
      params: new ExactShape({ key: new ProgressKeyShape() }),
      response: new ProgressRecordShape(),
      handle: ({ body, params, principal }, platform) =>
        this.service(platform).put(principal, { key: params.key, ...body }),
    });
  }

  private service(platform: Platform): ProgressService {
    return new SyncServices(platform).progress();
  }
}
