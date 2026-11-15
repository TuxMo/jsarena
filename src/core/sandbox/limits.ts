import { ByteSize } from "../limits/byte-size";
export type LimitSettings = {
  readonly sourceBytes: number;
  readonly memoryBytes: number;
  readonly stackBytes: number;
  readonly guestMilliseconds: number;
  readonly resultBytes: number;
  readonly logEntries: number;
  readonly logBytes: number;
  readonly diagnosticCharacters: number;
};
export class ExecutionLimits {
  static readonly DEFAULT = new ExecutionLimits({
    sourceBytes: ByteSize.kibibytes(32).bytes(),
    memoryBytes: ByteSize.mebibytes(16).bytes(),
    stackBytes: ByteSize.kibibytes(256).bytes(),
    guestMilliseconds: 100,
    resultBytes: ByteSize.kibibytes(4).bytes(),
    logEntries: 100,
    logBytes: ByteSize.kibibytes(8).bytes(),
    diagnosticCharacters: 500,
  });
  constructor(private readonly settings: LimitSettings) {}
  values(): LimitSettings {
    return this.settings;
  }
  sourceSize(): ByteSize {
    return ByteSize.bytes(this.settings.sourceBytes);
  }
  admitsLogs(lines: readonly string[]): boolean {
    const { logEntries, logBytes } = this.settings;
    const bytes = lines.reduce((total, line) => total + ByteSize.ofText(line).bytes(), 0);
    return lines.length <= logEntries && bytes <= logBytes;
  }
}
export class ShortenedText {
  private static readonly CUT_MARKER = "…";
  constructor(
    private readonly original: string,
    private readonly limit: number,
  ) {}
  text(): string {
    const marker = ShortenedText.CUT_MARKER;
    const fits = this.original.length <= this.limit;
    return fits ? this.original : this.original.slice(0, this.limit - marker.length) + marker;
  }
}
