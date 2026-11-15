import { and, eq, inArray } from "drizzle-orm";
import type { AccountId } from "../../core/identity/account-id";
import { AccessProblem } from "../../core/problems/code";
import { ReportKind } from "../../core/visibility/report-kind";
import type { Database } from "../db/database";
import { publishedItem, ratingLedger, report, takedown, user } from "../db/schema";
import { FailureMapper } from "../problems/failure-mapper";
export class AccountDeletion {
  constructor(private readonly database: Database) {}
  async delete(account: AccountId): Promise<void> {
    await FailureMapper.storing(AccessProblem.DELETION_FAILED).around(() =>
      this.cascade(account.value()),
    );
  }
  private async cascade(userId: string): Promise<void> {
    const items = this.ownedItems(userId);
    const aboutHandle = and(
      eq(report.targetKind, ReportKind.HANDLE.name),
      eq(report.targetId, userId),
    );
    await this.database.batch([
      this.database.delete(ratingLedger).where(inArray(ratingLedger.itemId, items)),
      this.database.delete(report).where(inArray(report.targetId, items)),
      this.database.delete(report).where(aboutHandle),
      this.database.delete(takedown).where(inArray(takedown.publishedId, items)),
      this.database.delete(user).where(eq(user.id, userId)),
    ]);
  }
  private ownedItems(userId: string) {
    return this.database
      .select({ id: publishedItem.id })
      .from(publishedItem)
      .where(eq(publishedItem.ownerId, userId));
  }
}
