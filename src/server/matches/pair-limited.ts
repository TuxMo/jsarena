import type { RateLimited } from "../../core/limits/rate-limited";

export class PairLimited extends Error {
  readonly retryAfterSeconds: number;

  constructor(limited: RateLimited) {
    super("pair limited");
    this.retryAfterSeconds = limited.retryAfterSeconds;
  }
}
