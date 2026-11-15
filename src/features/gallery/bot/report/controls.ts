import type { FormEvent } from "react";
import type { ReportReasonName } from "../../../../core/visibility/report-reason";
import type { ReportProgress, ReportState } from "./state";
import type { ReportSubmission } from "./submission";

export class ReasonChoice {
  constructor(
    private readonly reason: ReportReasonName,
    private readonly change: (reason: ReportReasonName) => void,
  ) {}

  name(): ReportReasonName {
    return this.reason;
  }

  choose(reason: ReportReasonName): void {
    this.change(reason);
  }
}

export class ReportSender {
  constructor(
    private readonly submission: ReportSubmission,
    private readonly progress: ReportProgress,
  ) {}

  state(): ReportState {
    return this.progress.state();
  }

  async send(reason: ReportReasonName): Promise<void> {
    this.progress.begin();
    this.progress.finish(await this.submission.send(reason));
  }
}

export class ReportFormControls {
  constructor(
    private readonly choice: ReasonChoice,
    private readonly sender: ReportSender,
  ) {}

  reason(): ReportReasonName {
    return this.choice.name();
  }

  choose(reason: ReportReasonName): void {
    this.choice.choose(reason);
  }

  state(): ReportState {
    return this.sender.state();
  }

  submit(event: FormEvent): void {
    event.preventDefault();
    void this.sender.send(this.choice.name());
  }
}
