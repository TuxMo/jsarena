import type { BatchItem } from "drizzle-orm/batch";
import { ReportKind } from "../../../core/visibility/report-kind";
import type { ReportSubjects } from "./subjects";
import type { ReportTarget } from "./target";
export class HandleTarget implements ReportTarget {
  readonly kind = ReportKind.HANDLE.name;
  constructor(private readonly subject: string) {}
  resolve(subjects: ReportSubjects): Promise<string> {
    return subjects.accountIdOfHandle(this.subject);
  }
  onReported(): BatchItem<"sqlite">[] {
    return [];
  }
  accountOf(): string {
    return this.subject;
  }
}
