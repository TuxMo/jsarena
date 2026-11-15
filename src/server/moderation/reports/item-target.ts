import type { BatchItem } from "drizzle-orm/batch";
import { StoredModeration } from "../../../core/visibility/moderation-state";
import { ReportKind } from "../../../core/visibility/report-kind";
import type { ReportSubjects } from "./subjects";
import type { ReportTarget } from "./target";
export class ItemTarget implements ReportTarget {
  readonly kind = ReportKind.ITEM.name;
  constructor(private readonly itemId: string) {}
  resolve(subjects: ReportSubjects): Promise<string> {
    return subjects.liveItemId(this.itemId);
  }
  onReported(subjects: ReportSubjects, id: string): BatchItem<"sqlite">[] {
    const visible = StoredModeration.visible();
    return [subjects.markModeration(id, visible.state())];
  }
  accountOf(itemOwner: string | null): string {
    return itemOwner ?? this.itemId;
  }
}
