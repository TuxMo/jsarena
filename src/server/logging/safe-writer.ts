import type { Redaction } from "./redaction";
export type LogSink = (line: string) => unknown;
export class SafeWriter {
  constructor(
    private readonly sink: LogSink,
    private readonly redaction: Redaction,
  ) {}
  write(entry: object): void {
    try {
      this.sink(JSON.stringify(this.redaction.redact(entry)));
    } catch {
      return;
    }
  }
}
