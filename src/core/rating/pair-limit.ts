import { Duration } from "../limits/duration";
import { EventLog } from "../limits/event-log";
import { SlidingWindow } from "../limits/sliding-window";
export class PairKey {
  private static readonly SEPARATOR = ":";
  private constructor(private readonly text: string) {}
  static between(firstItemId: string, secondItemId: string): PairKey {
    const ordered = [firstItemId, secondItemId].sort();
    return new PairKey(ordered.join(PairKey.SEPARATOR));
  }
  equals(other: PairKey): boolean {
    return this.text === other.text;
  }
  value(): string {
    return this.text;
  }
}
export type RankedMatchTime = { readonly pairKey: PairKey; readonly submittedAt: number };
export class PairWindow {
  private static readonly MATCHES_PER_PAIR = 5;
  static readonly STANDARD = new PairWindow(
    new SlidingWindow(PairWindow.MATCHES_PER_PAIR, Duration.days(1).milliseconds()),
  );
  private constructor(private readonly sliding: SlidingWindow) {}
  window(): SlidingWindow {
    return this.sliding;
  }
  admit(events: EventLog, now: number): void {
    this.sliding.admit(events, now);
  }
}
export class PairLimit {
  constructor(private readonly pairKey: PairKey) {}
  admit(matches: readonly RankedMatchTime[], now: number): void {
    const ofPair = matches.filter((match) => this.concerns(match));
    const log = new EventLog(ofPair.map((match) => match.submittedAt));
    PairWindow.STANDARD.admit(log, now);
  }
  private concerns(match: RankedMatchTime): boolean {
    return this.pairKey.equals(match.pairKey);
  }
}
