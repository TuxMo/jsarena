import { HttpMethod } from "../../core/contracts/http-method";
import { ItemResponse } from "../../core/responses/gallery";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { IdParams } from "../app/route/id-params";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import { GalleryPath } from "./path";
import type { Showcase } from "./publishing/showcase";
import { GalleryServices } from "./services";
import { EditRequest } from "./shapes/publish-request";
export class ItemRoutes implements RouteSet {
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.edit(), this.unpublish()];
  }
  private edit() {
    return new Route({
      method: HttpMethod.PATCH.name,
      path: GalleryPath.ITEM.text(),
      access: this.access.required(),
      body: new EditRequest(),
      query: new ExactShape({}),
      params: new IdParams(),
      response: new ItemResponse(),
      handle: ({ body, params, principal }, platform) =>
        this.showcase(platform).edit({ ownerId: principal, body }, params.id, platform.clock()),
    });
  }
  private unpublish() {
    return new Route({
      method: HttpMethod.DELETE.name,
      path: GalleryPath.ITEM.text(),
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new IdParams(),
      response: new ItemResponse(),
      handle: ({ params, principal }, platform) =>
        this.showcase(platform).withdraw(principal, params.id, platform.clock()),
    });
  }
  private showcase(platform: Platform): Showcase {
    return new GalleryServices(platform).showcase();
  }
}
