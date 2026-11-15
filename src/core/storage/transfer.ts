import type { AppearanceIdentity } from "../contracts/appearance";
import type { Strategy } from "../contracts/strategy";
import type { JsonObject } from "../shape/records";
import { ImportProblem, type ImportProblemName } from "./import-problem";
import { ImportRules, StrategyFileFormat } from "./shapes/import-rules";
export type PortableStrategy = {
  readonly name: string;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
};
export type ImportResult =
  | { readonly ok: true; readonly portable: PortableStrategy }
  | { readonly ok: false; readonly problem: ImportProblemName };
type Json = { readonly ok: true; readonly value: unknown } | { readonly ok: false };
export class StrategyFileLimit {
  static readonly LIMIT = new StrategyFileLimit(64 * 1024);
  private static readonly BYTES_PER_KIBIBYTE = 1024;
  private constructor(private readonly size: number) {}
  characters(): number {
    return this.size;
  }
  kibibytes(): number {
    return this.size / StrategyFileLimit.BYTES_PER_KIBIBYTE;
  }
}
export class StrategyExport {
  constructor(private readonly portable: PortableStrategy) {}
  text(): string {
    const file = { ...StrategyFileFormat.CURRENT.header(), ...this.portable };
    return JSON.stringify(file, null, 2);
  }
}
export class StrategyImport {
  constructor(
    private readonly text: string,
    private readonly supportedLanguages: readonly string[],
  ) {}
  result(): ImportResult {
    const oversized = this.text.length > StrategyFileLimit.LIMIT.characters();
    return oversized ? this.rejected(ImportProblem.TOO_LARGE) : this.parsed();
  }
  private parsed(): ImportResult {
    const json = this.json();
    return json.ok ? this.read(json.value) : this.rejected(ImportProblem.NOT_JSON);
  }
  private read(value: unknown): ImportResult {
    const broken = new ImportRules(this.supportedLanguages).firstBroken(value);
    return broken === undefined ? this.accepted(value as JsonObject) : this.rejected(broken);
  }
  private accepted(file: JsonObject): ImportResult {
    const { strategy, appearance } = file as unknown as PortableStrategy;
    return { ok: true, portable: { name: String(file.name).trim(), strategy, appearance } };
  }
  private json(): Json {
    try {
      return { ok: true, value: JSON.parse(this.text) };
    } catch {
      return { ok: false };
    }
  }
  private rejected(problem: ImportProblem): ImportResult {
    return { ok: false, problem: problem.name as ImportProblemName };
  }
}
