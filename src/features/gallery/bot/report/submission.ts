import type { ApiClient } from "../../../../app/api/client";
import { PublishedItems } from "../../../../app/api/endpoints/published";
import type { ReportReasonName } from "../../../../core/visibility/report-reason";
import { FailedReport, type ReportState, SentReport } from "./state";

export class ReportSubmission {
  constructor(
    private readonly client: ApiClient,
    private readonly itemId: string,
  ) {}

  async send(reason: ReportReasonName): Promise<ReportState> {
    const outcome = await this.client.call(PublishedItems.API.report(this.itemId, reason));
    return outcome.fold<ReportState>(
      () => SentReport.SENT,
      (failure) => new FailedReport(failure.message()),
    );
  }
}
