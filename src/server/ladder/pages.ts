import { and, type SQL, sql } from "drizzle-orm";
import type { LadderEntry } from "../../core/ladder/position";
import type { Database } from "../db/database";
import { ItemClause } from "../db/item-clause";
import { player, publishedItem, publishedRevision } from "../db/schema";
import { AfterPosition } from "./after-position";
import { LadderMembers } from "./members";
import { LadderOrder } from "./order";

export class LadderPages {
  private static readonly COLUMNS = {
    itemId: publishedItem.id,
    displayName: publishedItem.displayName,
    handle: sql<string>`${player.handle}`,
    rating: publishedRevision.rating,
    firstPublishedAt: sql<number>`${publishedItem.createdAt}`,
  };

  constructor(private readonly database: Database) {}

  page(after: LadderEntry | undefined, size: number) {
    return this.database
      .select(LadderPages.COLUMNS)
      .from(publishedItem)
      .innerJoin(publishedRevision, ItemClause.LATEST_REVISION.sql())
      .innerJoin(player, ItemClause.OWNER.sql())
      .where(this.within(after))
      .orderBy(...new LadderOrder().clauses())
      .limit(size);
  }

  private within(after: LadderEntry | undefined): SQL | undefined {
    const members = new LadderMembers(this.database).clause();
    return after === undefined ? members : and(members, new AfterPosition(after).follows());
  }
}
