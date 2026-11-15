import { ByteSize } from "../../limits/byte-size";
import type { ExecutionLimits } from "../limits";
export class StrategySource {
  private static readonly NEWLINE = "\n";
  constructor(private readonly source: string) {}
  fitsWithin(limits: ExecutionLimits): boolean {
    return ByteSize.ofText(this.source).isWithin(limits.sourceSize());
  }
  contains(line: number | undefined): line is number {
    return line !== undefined && line <= this.lineCount();
  }
  private lineCount(): number {
    return this.source.split(StrategySource.NEWLINE).length;
  }
}
