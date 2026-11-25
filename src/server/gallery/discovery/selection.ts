import { and, eq, type SQL, sql } from "drizzle-orm";
import { publishedItem } from "../../db/schema";
import { AfterCursor } from "../catalogue/after-cursor";
import { CompetitiveColumns } from "../catalogue/competitive-columns";
import { PublishedMembers } from "../catalogue/published-members";
import type { GalleryQuery } from "../shapes/gallery-query";
import { ItemCursor } from "../shapes/item-cursor";
import { OffsetCursor } from "../shapes/offset-cursor";
import { GallerySearch } from "./search";

export class GallerySelection {
  constructor(
    private readonly query: GalleryQuery,
    private readonly competition = new CompetitiveColumns(),
  ) {}
  where(): SQL | undefined {
    return and(
      new PublishedMembers().clause(),
      this.search(),
      this.silhouette(),
      this.ranking(),
      this.after(),
    );
  }
  order() {
    return this.query.sort;
  }
  offset(): number {
    const cursor = this.query.cursor;
    return cursor instanceof OffsetCursor ? cursor.offset() : 0;
  }
  private search(): SQL | undefined {
    const search = new GallerySearch(this.query.search);
    return search.clause();
  }
  private silhouette(): SQL | undefined {
    return this.query.silhouette === "all"
      ? undefined
      : eq(
          sql`json_extract(${publishedItem.appearanceJson}, '$.recipe.silhouette')`,
          this.query.silhouette,
        );
  }
  private ranking(): SQL | undefined {
    if (this.query.ranking === "all") {
      return undefined;
    }
    const comparison = this.query.ranking === "ranked" ? sql`> 0` : sql`= 0`;
    return sql`${this.competition.matches()} ${comparison}`;
  }
  private after(): SQL | undefined {
    if (this.query.sort !== "newest") {
      return undefined;
    }
    return this.query.cursor instanceof ItemCursor
      ? new AfterCursor(this.query.cursor).follows()
      : undefined;
  }
}
