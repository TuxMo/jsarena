export class EventLog {
  private readonly times: readonly number[];
  constructor(times: readonly number[]) {
    this.times = [...times].sort((first, second) => first - second);
  }
  after(boundary: number): EventLog {
    return new EventLog(this.times.filter((time) => time > boundary));
  }
  releasingAt(limit: number): number {
    return Math.min(...this.times.slice(-limit));
  }
  size(): number {
    return this.times.length;
  }
}
