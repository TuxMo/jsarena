import type { Endpoint } from "../../../app/api/endpoint";
import {
  type GalleryEntry,
  GalleryListing,
  type GalleryPage,
} from "../../../app/api/endpoints/listings";
import type { PageSource } from "../../../app/remote/page/page-loader";
import type { ReadPage } from "../../../app/remote/page/page-state";
import type { GalleryDiscovery } from "../../../core/gallery/discovery";

export class GalleryPaging implements PageSource<GalleryPage, GalleryEntry> {
  static readonly API = new GalleryPaging({
    search: "",
    silhouette: "all",
    ranking: "all",
    sort: "newest",
  });
  constructor(private readonly discovery: GalleryDiscovery) {}

  endpointAt(cursor: string | undefined): Endpoint<GalleryPage> {
    return GalleryListing.API.page(cursor, this.discovery);
  }

  read: ReadPage<GalleryPage, GalleryEntry> = (raw) => ({
    raw,
    items: raw.items,
    next: raw.nextCursor ?? undefined,
  });
}
