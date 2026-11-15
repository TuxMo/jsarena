import type { SQL } from "drizzle-orm";
import type { Database } from "../db/database";
import { ItemClause } from "../db/item-clause";
import { player, publishedItem, publishedRevision } from "../db/schema";
import { LadderOrder } from "./order";

export class Ranking {
  private static readonly ALIAS = "ranking";
  constructor(
    private readonly database: Database,
    private readonly members: SQL | undefined,
  ) {}

  subquery() {
    const columns = {
      itemId: publishedItem.id,
      ownerId: publishedItem.ownerId,
      displayName: publishedItem.displayName,
      rating: publishedRevision.rating,
      rank: new LadderOrder().rank(),
    };
    return this.database
      .select(columns)
      .from(publishedItem)
      .innerJoin(publishedRevision, ItemClause.LATEST_REVISION.sql())
      .innerJoin(player, ItemClause.OWNER.sql())
      .where(this.members)
      .as(Ranking.ALIAS);
  }
}
