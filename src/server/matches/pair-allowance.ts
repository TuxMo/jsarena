import { RateLimited } from "../../core/limits/rate-limited";
import {
  type PairKey,
  PairLimit,
  PairWindow,
  type RankedMatchTime,
} from "../../core/rating/pair-limit";
import { PairLimited } from "./pair-limited";
import type { PairHistory } from "./store/pair-history";

export class PairAllowance {
  constructor(private readonly history: PairHistory) {}

  async assertWithin(pairKey: PairKey, now: number): Promise<void> {
    const window = PairWindow.STANDARD.window();
    const recent = await this.history.recent(pairKey, window.opensAt(now));
    this.admit(pairKey, recent, now);
  }

  private admit(pairKey: PairKey, recent: readonly RankedMatchTime[], now: number): void {
    try {
      new PairLimit(pairKey).admit(recent, now);
    } catch (failure) {
      throw failure instanceof RateLimited ? new PairLimited(failure) : failure;
    }
  }
}
