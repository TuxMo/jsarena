import { HttpMethod } from "../../core/contracts/http-method";
import { BodyLimit } from "../../core/limits/body-limit";
import { UploadResponse, VersionFields, VersionRecordShape } from "../../core/responses/sync";
import { ExactShape } from "../../core/shape/exact";
import { IdentifierShape } from "../../core/shape/text";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import { SyncServices } from "./services";
import type { VersionService } from "./versions/service";

export class VersionRoutes implements RouteSet {
  constructor(private readonly access: Access) {}

  routes(): readonly Endpoint[] {
    return [this.get(), this.put()];
  }

  private get() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/versions/:id",
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({ id: new IdentifierShape() }),
      response: new VersionRecordShape(),
      handle: ({ params, principal }, platform) => this.service(platform).get(principal, params.id),
    });
  }

  private put() {
    return new Route({
      method: HttpMethod.PUT.name,
      path: "/api/versions/:id",
      access: this.access.required(),
      ceiling: BodyLimit.STRATEGY_UPLOAD,
      body: new ExactShape(new VersionFields().fields()),
      query: new ExactShape({}),
      params: new ExactShape({ id: new IdentifierShape() }),
      response: new UploadResponse(),
      handle: async ({ body, params, principal }, platform) => {
        const status = await this.service(platform).upload(principal, { id: params.id, ...body });
        return { id: params.id, status };
      },
    });
  }

  private service(platform: Platform): VersionService {
    return new SyncServices(platform).versions();
  }
}
