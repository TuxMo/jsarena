import { Duration } from "../../core/limits/duration";
import type { EventLog } from "../../core/limits/event-log";
import { RateLimit } from "../../core/limits/rate-limit";
import { SlidingWindow } from "../../core/limits/sliding-window";
export class RatePolicy {
  static readonly HANDLE = new RatePolicy("handle", 5, Duration.hours(1));
  static readonly PUBLISH = new RatePolicy("publish", 10, Duration.hours(1));
  static readonly REPORT = new RatePolicy("report", 5, Duration.days(1));
  static readonly CHALLENGE = new RatePolicy("challenge", 10, Duration.minutes(1));
  private readonly rule: RateLimit;
  private constructor(bucket: string, attempts: number, within: Duration) {
    this.rule = new RateLimit(bucket, new SlidingWindow(attempts, within.milliseconds()));
  }
  bucket(): string {
    return this.rule.bucket();
  }
  opensAt(now: number): number {
    return this.rule.opensAt(now);
  }
  admit(events: EventLog, now: number): void {
    this.rule.admit(events, now);
  }
}
