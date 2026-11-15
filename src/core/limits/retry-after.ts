export class RetryAfter {
  private static readonly MILLISECONDS_PER_SECOND = 1000;
  private static readonly MINIMUM_SECONDS = 1;
  private constructor(private readonly wholeSeconds: number) {}
  static fromWait(waitMilliseconds: number, windowMilliseconds: number): RetryAfter {
    const seconds = Math.ceil(waitMilliseconds / RetryAfter.MILLISECONDS_PER_SECOND);
    const windowSeconds = Math.ceil(windowMilliseconds / RetryAfter.MILLISECONDS_PER_SECOND);
    return new RetryAfter(Math.min(Math.max(seconds, RetryAfter.MINIMUM_SECONDS), windowSeconds));
  }
  seconds(): number {
    return this.wholeSeconds;
  }
}
