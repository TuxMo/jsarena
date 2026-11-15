import type { BatchItem } from "drizzle-orm/batch";
import type { ReportKindName } from "../../../core/visibility/report-kind";
import type { ReportSubjects } from "./subjects";
export interface ReportTarget {
  readonly kind: ReportKindName;
  resolve(subjects: ReportSubjects): Promise<string>;
  onReported(subjects: ReportSubjects, id: string): BatchItem<"sqlite">[];
  accountOf(itemOwner: string | null): string;
}
