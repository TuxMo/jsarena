import type { ByteSize } from "../../core/limits/byte-size";
import { ExecutionLimits } from "../../core/sandbox/limits";
import EN from "../../core/ui/locale/en.json";
import { Template } from "../../core/ui/text/template";

export class SourceLimit {
  static readonly DEFAULT = new SourceLimit(ExecutionLimits.DEFAULT.sourceSize());
  constructor(private readonly size: ByteSize) {}
  maxBytes(): number {
    return this.size.bytes();
  }
  warning(): string {
    return new Template(EN.workbench.tooLong).fill({ sourceKibibytes: this.size.inKibibytes() });
  }
}
