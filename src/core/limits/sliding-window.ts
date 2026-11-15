import type { EventLog } from "./event-log";
import { RateLimited } from "./rate-limited";
import { RetryAfter } from "./retry-after";
export class SlidingWindow {
  constructor(
    private readonly limit: number,
    private readonly duration: number,
  ) {}
  admit(events: EventLog, now: number): void {
    const live = events.after(this.opensAt(now));
    if (live.size() >= this.limit) {
      throw new RateLimited(this.retryAfter(live, now));
    }
  }
  opensAt(now: number): number {
    return now - this.duration;
  }
  capacity(): number {
    return this.limit;
  }
  private retryAfter(live: EventLog, now: number): RetryAfter {
    const wait = live.releasingAt(this.limit) + this.duration - now;
    return RetryAfter.fromWait(wait, this.duration);
  }
}
