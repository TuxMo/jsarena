export class Duration {
  private static readonly MILLISECONDS_PER_SECOND = 1000;
  private static readonly MILLISECONDS_PER_MINUTE = 60_000;
  private static readonly MILLISECONDS_PER_HOUR = 3_600_000;
  private static readonly MILLISECONDS_PER_DAY = 86_400_000;
  private constructor(private readonly count: number) {}
  static milliseconds(count: number): Duration {
    return new Duration(count);
  }
  static minutes(count: number): Duration {
    return new Duration(count * Duration.MILLISECONDS_PER_MINUTE);
  }
  static hours(count: number): Duration {
    return new Duration(count * Duration.MILLISECONDS_PER_HOUR);
  }
  static days(count: number): Duration {
    return new Duration(count * Duration.MILLISECONDS_PER_DAY);
  }
  milliseconds(): number {
    return this.count;
  }
  seconds(): number {
    return this.count / Duration.MILLISECONDS_PER_SECOND;
  }
  times(factor: number): Duration {
    return new Duration(this.count * factor);
  }
}
