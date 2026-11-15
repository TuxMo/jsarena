import { ByteSize } from "../../../core/limits/byte-size";
import { ExecutionLimits } from "../../../core/sandbox/limits";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";

export class PlayerApiLimits {
  static readonly DEFAULT = new PlayerApiLimits(ExecutionLimits.DEFAULT);
  private static readonly LOCALE = "en";
  constructor(private readonly limits: ExecutionLimits) {}
  lines(): string[] {
    const values = this.values();
    const { limitLines } = EN.playerApi;
    return limitLines.map((line) => new Template(line).fill(values));
  }
  private values() {
    const { guestMilliseconds, memoryBytes, resultBytes } = this.limits.values();
    const source = this.limits.sourceSize();
    return {
      sourceKiB: source.inKibibytes(),
      milliseconds: guestMilliseconds,
      memoryMiB: ByteSize.bytes(memoryBytes).inMebibytes(),
      resultCharacters: resultBytes.toLocaleString(PlayerApiLimits.LOCALE),
    };
  }
}
