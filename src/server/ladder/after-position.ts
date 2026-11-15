import { and, eq, gt, lt, or, type SQL } from "drizzle-orm";
import type { LadderEntry } from "../../core/ladder/position";
import { publishedItem, publishedRevision } from "../db/schema";

export class AfterPosition {
  constructor(private readonly position: LadderEntry) {}

  follows(): SQL | undefined {
    const { rating, firstPublishedAt, itemId } = this.position;
    const tied = eq(publishedRevision.rating, rating);
    const created = new Date(firstPublishedAt);
    const sameTime = eq(publishedItem.createdAt, created);
    return or(
      lt(publishedRevision.rating, rating),
      and(tied, gt(publishedItem.createdAt, created)),
      and(tied, sameTime, gt(publishedItem.id, itemId)),
    );
  }
}
