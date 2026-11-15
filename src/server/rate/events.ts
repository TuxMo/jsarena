import { and, eq, gt } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import type { AccountId } from "../../core/identity/account-id";
import { EventLog } from "../../core/limits/event-log";
import type { Database } from "../db/database";
import { rateEvent } from "../db/schema";
import type { IdSource } from "../platform/id-source";
import type { RatePolicy } from "./policy";
import { RateEventRow } from "./row";
export class RateEvents {
  constructor(
    private readonly database: Database,
    private readonly ids: IdSource,
  ) {}
  async admit(account: AccountId, policy: RatePolicy, now: number): Promise<void> {
    await this.assertWithin(account, policy, now);
    await this.recording(account, policy, now);
  }
  async assertWithin(account: AccountId, policy: RatePolicy, now: number): Promise<void> {
    policy.admit(await this.eventsSince(account, policy, now), now);
  }
  recording(account: AccountId, policy: RatePolicy, now: number): BatchItem<"sqlite"> {
    const row = new RateEventRow(account, policy).values(this.ids.newId(), now);
    return this.database.insert(rateEvent).values(row);
  }
  async eventsSince(account: AccountId, policy: RatePolicy, now: number): Promise<EventLog> {
    const ours = and(
      eq(rateEvent.userId, account.value()),
      eq(rateEvent.bucket, policy.bucket()),
      gt(rateEvent.at, new Date(policy.opensAt(now))),
    );
    const found = await this.database.select({ at: rateEvent.at }).from(rateEvent).where(ours);
    return new EventLog(found.map(({ at }) => at.getTime()));
  }
}
