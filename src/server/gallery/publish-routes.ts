import { HttpMethod } from "../../core/contracts/http-method";
import { BodyLimit } from "../../core/limits/body-limit";
import { PublishResponse } from "../../core/responses/gallery";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { IdParams } from "../app/route/id-params";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import { GalleryPath } from "./path";
import type { Publishing } from "./publishing/publishing";
import { GalleryServices } from "./services";
import { PublishRequest } from "./shapes/publish-request";
export class PublishRoutes implements RouteSet {
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.publish(), this.republish()];
  }
  private publish() {
    return new Route({
      method: HttpMethod.POST.name,
      path: GalleryPath.ITEMS.text(),
      access: this.access.required(),
      ceiling: BodyLimit.STRATEGY_UPLOAD,
      body: new PublishRequest(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new PublishResponse(),
      handle: ({ body, principal }, platform) =>
        this.publishing(platform).publish(
          { ownerId: principal, body },
          platform.ids(),
          platform.clock(),
        ),
    });
  }
  private republish() {
    return new Route({
      method: HttpMethod.PUT.name,
      path: GalleryPath.ITEM.text(),
      access: this.access.required(),
      ceiling: BodyLimit.STRATEGY_UPLOAD,
      body: new PublishRequest(),
      query: new ExactShape({}),
      params: new IdParams(),
      response: new PublishResponse(),
      handle: ({ body, params, principal }, platform) =>
        this.publishing(platform).republish(
          { ownerId: principal, body },
          params.id,
          platform.clock(),
        ),
    });
  }
  private publishing(platform: Platform): Publishing {
    return new GalleryServices(platform).publishing();
  }
}
