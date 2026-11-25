import { PageSize } from "../../../core/paging/page-size";
import type { Page } from "../../paging/page";
import type { PublishedBot } from "../catalogue/published-bot";
import type { GalleryQuery } from "../shapes/gallery-query";
import { OffsetCursor } from "../shapes/offset-cursor";

export class DiscoveryPageCursor {
  constructor(private readonly query: GalleryQuery) {}
  after(page: Page<PublishedBot>): string | null {
    return this.query.sort === "newest" ? this.newest(page) : this.offset(page);
  }
  private newest(page: Page<PublishedBot>): string | null {
    const boundary = page.boundary();
    return boundary === undefined ? null : boundary.cursor();
  }
  private offset(page: Page<PublishedBot>): string | null {
    if (page.boundary() === undefined) {
      return null;
    }
    const standard = PageSize.STANDARD;
    const next = OffsetCursor.at(this.previous() + standard.limit());
    return next.text();
  }
  private previous(): number {
    const cursor = this.query.cursor;
    return cursor instanceof OffsetCursor ? cursor.offset() : 0;
  }
}
