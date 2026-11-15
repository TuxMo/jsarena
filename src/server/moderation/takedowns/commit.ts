import { eq } from "drizzle-orm";
import type { ModerationState } from "../../../core/visibility/moderation-state";
import type { Database } from "../../db/database";
import { publishedItem, takedown } from "../../db/schema";
import type { IdSource } from "../../platform/id-source";
import { DatabaseFailed } from "../../problems/database-failed";
import type { Decision } from "./takedowns";
export class TakedownCommit {
  constructor(
    private readonly database: Database,
    private readonly ids: IdSource,
  ) {}
  async apply(decision: Decision, next: ModerationState): Promise<void> {
    try {
      await this.database.batch([this.change(decision, next), this.record(decision)]);
    } catch (failure) {
      throw new DatabaseFailed(failure);
    }
  }
  private change(decision: Decision, next: ModerationState) {
    const here = eq(publishedItem.id, decision.itemId);
    return this.database.update(publishedItem).set(next.persisted()).where(here);
  }
  private record(decision: Decision) {
    const { itemId, action, reason, now } = decision;
    const row = { id: this.ids.newId(), publishedId: itemId, at: new Date(now) };
    return this.database.insert(takedown).values({ ...row, reasonCode: reason, action });
  }
}
