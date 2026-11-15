import { eq } from "drizzle-orm";
import {
  type ModerationState,
  StoredModeration,
  TakedownAction,
  type TakedownActionName,
} from "../../../core/visibility/moderation-state";
import type { Database } from "../../db/database";
import { Rows } from "../../db/rows";
import { publishedItem } from "../../db/schema";
import type { Clock } from "../../platform/clock";
import type { IdSource } from "../../platform/id-source";
import { TakedownCommit } from "./commit";
export type Decision = {
  readonly itemId: string;
  readonly action: TakedownActionName;
  readonly reason: string;
  readonly now: number;
};
export type Ruling = Omit<Decision, "now">;
export class Takedowns {
  private static readonly COLUMNS = {
    moderation: publishedItem.moderation,
    reason: publishedItem.moderationReason,
  };
  private readonly commit: TakedownCommit;
  constructor(
    private readonly database: Database,
    ids: IdSource,
  ) {
    this.commit = new TakedownCommit(database, ids);
  }
  async decide(ruling: Ruling, clock: Clock) {
    const decision = { ...ruling, now: clock.now() };
    const next = this.transition(await this.stateOf(decision.itemId), decision);
    await this.commit.apply(decision, next);
    return { itemId: decision.itemId, moderation: next.label() };
  }
  private async stateOf(itemId: string): Promise<ModerationState> {
    const here = eq(publishedItem.id, itemId);
    const rows = await this.database.select(Takedowns.COLUMNS).from(publishedItem).where(here);
    const found = new Rows(rows).first();
    return new StoredModeration(found.moderation, found.reason).state();
  }
  private transition(current: ModerationState, decision: Decision): ModerationState {
    if (decision.action === TakedownAction.RESTORE.name) {
      return current.restore();
    }
    return current.takeDown(decision.reason);
  }
}
