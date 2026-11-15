import { and, desc, eq } from "drizzle-orm";
import { ReportKind } from "../../core/visibility/report-kind";
import type { Database } from "../db/database";
import { publishedItem, report } from "../db/schema";
import { ReportTargets } from "./reports/targets";
import { ReviewLimit } from "./review-limit";
export class ReportReview {
  private static readonly COLUMNS = {
    id: report.id,
    kind: report.targetKind,
    targetId: report.targetId,
    reporterId: report.reporterId,
    reason: report.reasonCode,
    at: report.createdAt,
    itemOwnerId: publishedItem.ownerId,
  };
  private static readonly ABOUT_ITEM = and(
    eq(report.targetKind, ReportKind.ITEM.name),
    eq(report.targetId, publishedItem.id),
  );
  constructor(private readonly database: Database) {}
  async list() {
    const rows = await this.database
      .select(ReportReview.COLUMNS)
      .from(report)
      .leftJoin(publishedItem, ReportReview.ABOUT_ITEM)
      .orderBy(desc(report.createdAt), desc(report.id))
      .limit(ReviewLimit.STANDARD.limit());
    return {
      reports: rows.map(({ itemOwnerId, at, ...rest }) => ({
        ...rest,
        accountId: ReportTargets.STANDARD.accountOf(rest.kind, rest.targetId, itemOwnerId),
        at: at.getTime(),
      })),
    };
  }
}
