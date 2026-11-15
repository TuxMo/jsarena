import type { EventLog } from "./event-log";
import type { SlidingWindow } from "./sliding-window";
export class RateLimit {
  constructor(
    private readonly name: string,
    private readonly window: SlidingWindow,
  ) {}
  bucket(): string {
    return this.name;
  }
  admit(events: EventLog, now: number): void {
    this.window.admit(events, now);
  }
  opensAt(now: number): number {
    return this.window.opensAt(now);
  }
}
