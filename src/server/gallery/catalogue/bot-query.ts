import { asc, desc, type SQL, sql } from "drizzle-orm";
import type { Database } from "../../db/database";
import { ItemClause } from "../../db/item-clause";
import { player, publishedItem, publishedRevision } from "../../db/schema";
import { DiscoveryOrder } from "../discovery/order";
import type { GallerySelection } from "../discovery/selection";
import { CompetitiveColumns } from "./competitive-columns";
export class BotQuery {
  private static readonly BOT = {
    id: publishedItem.id,
    ownerId: publishedItem.ownerId,
    displayName: publishedItem.displayName,
    description: publishedItem.description,
    appearanceJson: publishedItem.appearanceJson,
    visibility: publishedItem.visibility,
    lifecycle: publishedItem.lifecycle,
    moderation: publishedItem.moderation,
    moderationReason: publishedItem.moderationReason,
    currentRevision: publishedItem.currentRevision,
    createdAt: publishedItem.createdAt,
    ownerHandle: sql<string>`${player.handle}`,
    ownerStatus: player.status,
    language: publishedRevision.language,
    source: publishedRevision.source,
    forkItemId: publishedRevision.forkItemId,
    forkRevision: publishedRevision.forkRevision,
    rating: publishedRevision.rating,
    ...new CompetitiveColumns().selection(),
  };
  constructor(private readonly database: Database) {}
  discovered(selection: GallerySelection, size: number) {
    const matching = this.matching(selection.where());
    const ordered = matching.orderBy(...new DiscoveryOrder(selection.order()).clauses());
    const limited = ordered.limit(size);
    return limited.offset(selection.offset());
  }
  newestFirst(where: SQL | undefined) {
    const matching = this.matching(where);
    return matching.orderBy(desc(publishedItem.createdAt), asc(publishedItem.id));
  }
  matching(where: SQL | undefined) {
    return this.joined().where(where);
  }
  private joined() {
    return this.database
      .select(BotQuery.BOT)
      .from(publishedItem)
      .innerJoin(publishedRevision, ItemClause.LATEST_REVISION.sql())
      .innerJoin(player, ItemClause.OWNER.sql());
  }
}
