import { type DecisionResult, DiagnosticKind } from "../contracts/decision";
import type { LanguageId } from "../contracts/strategy";
import { CheckedSandbox } from "./checked-sandbox";
import { Fault } from "./fault";
import { ExecutionLimits } from "./limits";
import type { SourceSandbox } from "./protocol";
import type { LanguageRuntimes, StrategyRequest } from "./strategy";

export class RuntimeRegistry implements LanguageRuntimes {
  readonly #runtimes: ReadonlyMap<LanguageId, CheckedSandbox>;

  constructor(factories: ReadonlyMap<LanguageId, () => SourceSandbox>) {
    const checked = [...factories].map(
      ([language, factory]) =>
        [
          language,
          new CheckedSandbox({ language, factory, limits: ExecutionLimits.DEFAULT }),
        ] as const,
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
      ? Fault.of(DiagnosticKind.UNSUPPORTED_LANGUAGE.name, strategy.language).toResult()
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
