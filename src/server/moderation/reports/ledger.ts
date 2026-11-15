import type { BatchItem } from "drizzle-orm/batch";
import { PublishProblem } from "../../../core/problems/code";
import type { ReportKindName } from "../../../core/visibility/report-kind";
import type { Database } from "../../db/database";
import { report } from "../../db/schema";
import { UniqueConstraint } from "../../db/unique-constraint";
import type { IdSource } from "../../platform/id-source";
import { ApiError } from "../../problems/api-error";
import { DatabaseFailed } from "../../problems/database-failed";
import type { Filing } from "./filing";
import { ReportSubjects } from "./subjects";
import type { ReportTarget } from "./target";

type ReportRow = typeof report.$inferInsert;
export type Receipt = { readonly reportId: string };
export class ReportLedger {
  private static readonly DUPLICATE = new UniqueConstraint("report");
  constructor(
    private readonly database: Database,
    private readonly ids: IdSource,
  ) {}
  async file(filing: Filing, target: ReportTarget, event: BatchItem<"sqlite">): Promise<Receipt> {
    const subjects = new ReportSubjects(this.database);
    const subject = await target.resolve(subjects);
    const row = this.row(filing, target.kind, subject);
    await this.write(row, event, target.onReported(subjects, subject));
    return { reportId: row.id };
  }
  private async write(
    row: ReportRow,
    event: BatchItem<"sqlite">,
    hiding: BatchItem<"sqlite">[],
  ): Promise<void> {
    const filed = this.database.insert(report).values(row);
    await this.database.batch([filed, event, ...hiding]).catch(this.failed);
  }
  private row(filing: Filing, targetKind: ReportKindName, targetId: string) {
    const { reporter, reason, now } = filing;
    const id = this.ids.newId();
    return {
      id,
      reporterId: reporter.value(),
      targetKind,
      targetId,
      reasonCode: reason,
      createdAt: new Date(now),
    };
  }
  private failed(failure: unknown): never {
    throw ReportLedger.DUPLICATE.isRaisedBy(failure)
      ? ApiError.of(PublishProblem.REPORT_DUPLICATE)
      : new DatabaseFailed(failure);
  }
}
