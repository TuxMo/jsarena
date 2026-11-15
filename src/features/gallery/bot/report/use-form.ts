import { useState } from "react";
import type { ApiClient } from "../../../../app/api/client";
import { ReportReason, type ReportReasonName } from "../../../../core/visibility/report-reason";
import { ReasonChoice, ReportFormControls, ReportSender } from "./controls";
import { IdleReport, ReportProgress, type ReportState } from "./state";
import { ReportSubmission } from "./submission";

export function useReportForm(client: ApiClient, itemId: string): ReportFormControls {
  const [reason, choose] = useState<ReportReasonName>(ReportReason.INAPPROPRIATE.name);
  const [state, change] = useState<ReportState>(IdleReport.IDLE);
  const sender = new ReportSender(
    new ReportSubmission(client, itemId),
    new ReportProgress(state, change),
  );
  return new ReportFormControls(new ReasonChoice(reason, choose), sender);
}
