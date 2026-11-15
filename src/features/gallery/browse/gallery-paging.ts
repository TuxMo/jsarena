import type { Endpoint } from "../../../app/api/endpoint";
import {
  type GalleryEntry,
  GalleryListing,
  type GalleryPage,
} from "../../../app/api/endpoints/listings";
import type { PageSource } from "../../../app/remote/page/page-loader";
import type { ReadPage } from "../../../app/remote/page/page-state";

export class GalleryPaging implements PageSource<GalleryPage, GalleryEntry> {
  static readonly API = new GalleryPaging();

  endpointAt(cursor: string | undefined): Endpoint<GalleryPage> {
    return GalleryListing.API.page(cursor);
  }

  read: ReadPage<GalleryPage, GalleryEntry> = (raw) => ({
    raw,
    items: raw.items,
    next: raw.nextCursor ?? undefined,
  });
}
