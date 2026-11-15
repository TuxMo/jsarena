import { and, eq } from "drizzle-orm";
import type { PinnedFields } from "../../../core/ranked/pinned-revision";
import type { Database } from "../../db/database";
import { ItemClause } from "../../db/item-clause";
import { Rows } from "../../db/rows";
import { player, publishedItem, publishedRevision } from "../../db/schema";
import { Bot } from "./bot";

export class Bots {
  private static readonly FIELDS = {
    itemId: publishedItem.id,
    ownerId: publishedItem.ownerId,
    visibility: publishedItem.visibility,
    lifecycle: publishedItem.lifecycle,
    moderation: publishedItem.moderation,
    currentRevision: publishedItem.currentRevision,
    ownerStatus: player.status,
    language: publishedRevision.language,
    source: publishedRevision.source,
  };

  constructor(private readonly database: Database) {}

  async get(itemId: string): Promise<Bot> {
    const rows = await this.database
      .select(Bots.FIELDS)
      .from(publishedItem)
      .innerJoin(player, ItemClause.OWNER.sql())
      .innerJoin(publishedRevision, ItemClause.LATEST_REVISION.sql())
      .where(eq(publishedItem.id, itemId));
    return new Bot(new Rows(rows).first());
  }

  async ratingOf(pin: PinnedFields): Promise<number> {
    const named = and(
      eq(publishedRevision.itemId, pin.itemId),
      eq(publishedRevision.number, pin.revision),
    );
    const rows = await this.database
      .select({ rating: publishedRevision.rating })
      .from(publishedRevision)
      .where(named);
    const { rating } = new Rows(rows).first();
    return rating;
  }
}
