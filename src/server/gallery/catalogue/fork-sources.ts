import { inArray, sql } from "drizzle-orm";
import type { Database } from "../../db/database";
import { ItemClause } from "../../db/item-clause";
import { player, publishedItem } from "../../db/schema";
import { ForkLinks } from "./fork-links";
import type { PublishedBot } from "./published-bot";
export class ForkSources {
  private static readonly COLUMNS = {
    itemId: publishedItem.id,
    ownerId: publishedItem.ownerId,
    handle: sql<string>`${player.handle}`,
    visibility: publishedItem.visibility,
    lifecycle: publishedItem.lifecycle,
    moderation: publishedItem.moderation,
    currentRevision: publishedItem.currentRevision,
    ownerStatus: player.status,
  };
  constructor(private readonly database: Database) {}
  async linksFor(bots: readonly PublishedBot[]): Promise<ForkLinks> {
    const ids = bots.flatMap((bot) => bot.forkSourceId() ?? []);
    const facts = await this.database
      .select(ForkSources.COLUMNS)
      .from(publishedItem)
      .innerJoin(player, ItemClause.OWNER.sql())
      .where(inArray(publishedItem.id, ids));
    return new ForkLinks(facts);
  }
}
