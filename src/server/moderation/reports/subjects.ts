import { and, eq } from "drizzle-orm";
import { NameText } from "../../../core/identity/name-text";
import { Lifecycle } from "../../../core/visibility/facts";
import type { ModerationState } from "../../../core/visibility/moderation-state";
import type { Database } from "../../db/database";
import { Rows } from "../../db/rows";
import { player, publishedItem } from "../../db/schema";
export class ReportSubjects {
  constructor(private readonly database: Database) {}
  async liveItemId(itemId: string): Promise<string> {
    const live = and(
      eq(publishedItem.id, itemId),
      eq(publishedItem.lifecycle, Lifecycle.ACTIVE.name),
    );
    const rows = await this.database
      .select({ id: publishedItem.id })
      .from(publishedItem)
      .where(live);
    const found = new Rows(rows).first();
    return found.id;
  }
  async accountIdOfHandle(handle: string): Promise<string> {
    const named = eq(player.handleKey, new NameText(handle).normalized());
    const rows = await this.database.select({ id: player.userId }).from(player).where(named);
    const found = new Rows(rows).first();
    return found.id;
  }
  markModeration(itemId: string, expected: ModerationState) {
    const stillExpected = and(
      eq(publishedItem.id, itemId),
      eq(publishedItem.moderation, expected.label()),
    );
    const reported = expected.report();
    return this.database.update(publishedItem).set(reported.persisted()).where(stillExpected);
  }
}
