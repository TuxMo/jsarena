import { HttpMethod } from "../../core/contracts/http-method";
import {
  BotPageResponse,
  GalleryPageResponse,
  OwnItemsResponse,
} from "../../core/responses/gallery";
import { ExactShape } from "../../core/shape/exact";
import type { Access } from "../app/access/access";
import type { Endpoint } from "../app/endpoints";
import { NoBodyShape } from "../app/route/empty-input";
import { IdParams } from "../app/route/id-params";
import { Route } from "../app/route/route";
import type { RouteSet } from "../app/route-set";
import type { Platform } from "../platform/platform";
import type { Catalogue } from "./catalogue/catalogue";
import { GalleryPath } from "./path";
import { GalleryServices } from "./services";
import { GalleryQueryShape } from "./shapes/gallery-query";
export class BrowseRoutes implements RouteSet {
  constructor(private readonly access: Access) {}
  routes(): readonly Endpoint[] {
    return [this.gallery(), this.botPage(), this.ownItems()];
  }
  private gallery() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/gallery",
      access: this.access.open(),
      body: new NoBodyShape(),
      query: new GalleryQueryShape(),
      params: new ExactShape({}),
      response: new GalleryPageResponse(),
      handle: ({ query }, platform) => this.catalogue(platform).page(query.cursor),
    });
  }
  private botPage() {
    return new Route({
      method: HttpMethod.GET.name,
      path: GalleryPath.ITEM.text(),
      access: this.access.optional(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new IdParams(),
      response: new BotPageResponse(),
      handle: ({ params, principal }, platform) =>
        this.catalogue(platform).byId(principal?.value(), params.id),
    });
  }
  private ownItems() {
    return new Route({
      method: HttpMethod.GET.name,
      path: "/api/me/published",
      access: this.access.required(),
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: new OwnItemsResponse(),
      handle: ({ principal }, platform) => this.catalogue(platform).ownedBy(principal),
    });
  }
  private catalogue(platform: Platform): Catalogue {
    return new GalleryServices(platform).catalogue();
  }
}
