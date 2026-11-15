import { and, eq, type SQL } from "drizzle-orm";
import { player, publishedItem, publishedRevision } from "./schema";
export class ItemClause {
  static readonly LATEST_REVISION = new ItemClause(
    and(
      eq(publishedRevision.itemId, publishedItem.id),
      eq(publishedRevision.number, publishedItem.currentRevision),
    ),
  );
  static readonly OWNER = new ItemClause(eq(player.userId, publishedItem.ownerId));
  private constructor(private readonly condition: SQL | undefined) {}
  sql(): SQL | undefined {
    return this.condition;
  }
}
