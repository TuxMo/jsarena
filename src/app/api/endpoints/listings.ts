import type { GalleryDiscovery } from "../../../core/gallery/discovery";
import { type EntryView, GalleryPageResponse } from "../../../core/responses/gallery";
import { LeaderboardResponse } from "../../../core/responses/leaderboard";
import type { ParsedOf } from "../../../core/shape/shape";
import { Endpoint } from "../endpoint";
import { GalleryQueryPath } from "./gallery-query-path";
import { ApiPath } from "./path";
export type GalleryEntry = EntryView;
export type GalleryPage = ParsedOf<GalleryPageResponse>;
export type LeaderboardPage = ParsedOf<LeaderboardResponse>;
export type RankedEntry = LeaderboardPage["entries"][number];
export type OwnRanking = LeaderboardPage["mine"][number];
export class GalleryListing {
  static readonly API = new GalleryListing(ApiPath.of("/api/gallery"));
  constructor(private readonly path: ApiPath) {}
  page(cursor: string | undefined, discovery?: GalleryDiscovery): Endpoint<GalleryPage> {
    if (discovery === undefined) {
      return Endpoint.read(this.path.page(cursor), new GalleryPageResponse());
    }
    const query = new GalleryQueryPath(this.path, discovery);
    const path = query.at(cursor);
    return Endpoint.read(path, new GalleryPageResponse());
  }
}
export class LeaderboardListing {
  static readonly API = new LeaderboardListing(ApiPath.of("/api/leaderboard"));
  constructor(private readonly path: ApiPath) {}
  page(cursor: string | undefined): Endpoint<LeaderboardPage> {
    return Endpoint.read(this.path.page(cursor), new LeaderboardResponse());
  }
}
