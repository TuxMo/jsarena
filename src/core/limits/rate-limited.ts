import type { RetryAfter } from "./retry-after";
export class RateLimited extends Error {
  readonly retryAfterSeconds: number;
  constructor(retryAfter: RetryAfter) {
    super("rate limited");
    this.retryAfterSeconds = retryAfter.seconds();
  }
}
