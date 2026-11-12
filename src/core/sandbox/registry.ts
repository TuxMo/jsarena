import { type DecisionResult, DIAGNOSTIC_KINDS } from "../contracts/decision";
import type { LanguageId } from "../contracts/strategy";
import { CheckedSandbox } from "./checked-sandbox";
import { faultResult } from "./fault";
import { DEFAULT_LIMITS } from "./limits";
import type { SourceSandbox } from "./protocol";
import type { StrategyRequest, StrategyRuntime } from "./strategy";

export class RuntimeRegistry implements StrategyRuntime {
  readonly #runtimes: ReadonlyMap<LanguageId, CheckedSandbox>;

  constructor(factories: ReadonlyMap<LanguageId, () => SourceSandbox>) {
    const checked = [...factories].map(
      ([language, factory]) =>
        [language, new CheckedSandbox({ language, factory, limits: DEFAULT_LIMITS })] as const,
    );
    this.#runtimes = new Map(checked);
  }

  languages(): LanguageId[] {
    return [...this.#runtimes.keys()];
  }

  supports(language: LanguageId): boolean {
    return this.#runtimes.has(language);
  }

  async decide({ strategy, view }: StrategyRequest): Promise<DecisionResult> {
    const runtime = this.#runtimes.get(strategy.language);
    return runtime === undefined
      ? faultResult(DIAGNOSTIC_KINDS.unsupportedLanguage, strategy.language)
      : runtime.decide({ source: strategy.source, view });
  }

  cancel(): void {
    for (const runtime of this.#runtimes.values()) {
      runtime.cancel();
    }
  }

  dispose(): void {
    for (const runtime of this.#runtimes.values()) {
      runtime.dispose();
    }
  }
}
