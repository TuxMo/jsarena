import type { Clock } from "../../platform/clock";
import type { RateEvents } from "../../rate/events";
import { RatePolicy } from "../../rate/policy";
import type { Complaint } from "./filing";
import type { Receipt, ReportLedger } from "./ledger";
import { ReportTargets } from "./targets";
export class Reports {
  constructor(
    private readonly rates: RateEvents,
    private readonly ledger: ReportLedger,
  ) {}
  async file(complaint: Complaint, clock: Clock): Promise<Receipt> {
    const filing = { ...complaint, now: clock.now() };
    const { reporter, now } = filing;
    const target = ReportTargets.STANDARD.targetFor(filing.kind, filing.target);
    await this.rates.assertWithin(reporter, RatePolicy.REPORT, now);
    return this.ledger.file(filing, target, this.rates.recording(reporter, RatePolicy.REPORT, now));
  }
}
