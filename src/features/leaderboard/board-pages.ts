import type { Endpoint } from "../../app/api/endpoint";
import {
  LeaderboardListing,
  type LeaderboardPage,
  type RankedEntry,
} from "../../app/api/endpoints/listings";
import type { PageSource } from "../../app/remote/page/page-loader";
import type { ReadPage } from "../../app/remote/page/page-state";
export class BoardPaging implements PageSource<LeaderboardPage, RankedEntry> {
  static readonly API = new BoardPaging();
  endpointAt(cursor: string | undefined): Endpoint<LeaderboardPage> {
    return LeaderboardListing.API.page(cursor);
  }
  read: ReadPage<LeaderboardPage, RankedEntry> = (raw) => ({
    raw,
    items: raw.entries,
    next: raw.nextCursor ?? undefined,
  });
}
