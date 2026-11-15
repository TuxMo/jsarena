import { and, eq, gt } from "drizzle-orm";
import type { AccountId } from "../../core/identity/account-id";
import { Duration } from "../../core/limits/duration";
import { VerificationState } from "../../core/ranked/verification";
import type { Database } from "../db/database";
import { Rows } from "../db/rows";
import { player, rankedMatch } from "../db/schema";
import type { Clock } from "../platform/clock";

export class Rechecks {
  private static readonly WINDOW = Duration.days(30);
  constructor(private readonly database: Database) {}
  async mark(account: AccountId, clock: Clock): Promise<number> {
    await this.assertAccountExists(account);
    const ours = and(
      eq(rankedMatch.challengerId, account.value()),
      eq(rankedMatch.verification, VerificationState.SUBMITTED.name),
    );
    const marked = await this.database
      .update(rankedMatch)
      .set({ recheckMarked: true })
      .where(and(ours, this.recent(clock)))
      .returning({ id: rankedMatch.id });
    return marked.length;
  }
  private recent(clock: Clock) {
    const since = new Date(clock.now() - Rechecks.WINDOW.milliseconds());
    return gt(rankedMatch.submittedAt, since);
  }
  private async assertAccountExists(account: AccountId): Promise<void> {
    const found = await this.database
      .select({ id: player.userId })
      .from(player)
      .where(eq(player.userId, account.value()));
    new Rows(found).assertPresent();
  }
}
