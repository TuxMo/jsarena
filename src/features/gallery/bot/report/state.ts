export type ReportViews<Shown> = {
  readonly idle: () => Shown;
  readonly sending: () => Shown;
  readonly sent: () => Shown;
  readonly failed: (message: string) => Shown;
};

export abstract class ReportState {
  abstract show<Shown>(views: ReportViews<Shown>): Shown;
  abstract isSending(): boolean;
}

export class IdleReport extends ReportState {
  static readonly IDLE = new IdleReport();

  show<Shown>(views: ReportViews<Shown>): Shown {
    return views.idle();
  }

  isSending(): boolean {
    return false;
  }
}

export class SendingReport extends ReportState {
  static readonly SENDING = new SendingReport();

  show<Shown>(views: ReportViews<Shown>): Shown {
    return views.sending();
  }

  isSending(): boolean {
    return true;
  }
}

export class SentReport extends ReportState {
  static readonly SENT = new SentReport();

  show<Shown>(views: ReportViews<Shown>): Shown {
    return views.sent();
  }

  isSending(): boolean {
    return false;
  }
}

export class FailedReport extends ReportState {
  constructor(private readonly message: string) {
    super();
  }

  show<Shown>(views: ReportViews<Shown>): Shown {
    return views.failed(this.message);
  }

  isSending(): boolean {
    return false;
  }
}

export class ReportProgress {
  constructor(
    private readonly current: ReportState,
    private readonly change: (next: ReportState) => void,
  ) {}

  state(): ReportState {
    return this.current;
  }

  begin(): void {
    this.change(SendingReport.SENDING);
  }

  finish(next: ReportState): void {
    this.change(next);
  }
}
