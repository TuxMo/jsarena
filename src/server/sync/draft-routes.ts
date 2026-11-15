import { HttpMethod } from "../../core/contracts/http-method";
import { DraftFields, DraftPageResponse, DraftRecordShape } from "../../core/responses/sync";
import { ExactShape } from "../../core/shape/exact";
import { DraftKeyShape } from "../../core/versions/draft-key";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import type { DraftService } from "./drafts/service";
import { DraftTransfer } from "./drafts/transfer";
import { SyncServices } from "./services";
import { CursorQueryShape } from "./shapes";

export class DraftRoutes implements RouteSet {
  constructor(private readonly access: Access) {}

  routes(): readonly Endpoint[] {
    return [this.list(), this.put()];
  }

  private list() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/sync/drafts",
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new CursorQueryShape(new DraftKeyShape()),
      params: new ExactShape({}),
      response: new DraftPageResponse(),
      handle: async ({ query, principal }, platform) => {
        const page = await this.service(platform).page(principal, query.cursor);
        return page.record();
      },
    });
  }

  private put() {
    return new Route({
      method: HttpMethod.PUT.name,
      path: "/api/drafts/:key",
      access: this.access.required(),
      body: new ExactShape(new DraftFields().fields()),
      query: new ExactShape({}),
      params: new ExactShape({ key: new DraftKeyShape() }),
      response: new DraftRecordShape(),
      handle: async ({ body, params, principal }, platform) => {
        const incoming = DraftTransfer.fromRequest(params.key, body).state();
        const stored = await this.service(platform).put(principal, incoming);
        return DraftTransfer.of(stored).record();
      },
    });
  }

  private service(platform: Platform): DraftService {
    return new SyncServices(platform).drafts();
  }
}
