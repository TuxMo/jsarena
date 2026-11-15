import type { ExecutionLimits } from "./limits";
export class LogMarker {
  static readonly TRUNCATED = new LogMarker("[jsarena:logs-truncated]");
  private constructor(private readonly marker: string) {}
  text(): string {
    return this.marker;
  }
  matches(line: unknown): boolean {
    return line === this.marker;
  }
}
export class LogBook {
  private readonly lines: string[] = [];
  constructor(private readonly limits: ExecutionLimits) {}
  record(line: string): void {
    if (this.isTruncated()) {
      return;
    }
    this.lines.push(this.hasRoomFor(line) ? line : LogMarker.TRUNCATED.text());
  }
  entries(): readonly string[] {
    return [...this.lines];
  }
  private hasRoomFor(line: string): boolean {
    return this.limits.admitsLogs([...this.lines, line]);
  }
  private isTruncated(): boolean {
    return LogMarker.TRUNCATED.matches(this.lines.at(-1));
  }
}
