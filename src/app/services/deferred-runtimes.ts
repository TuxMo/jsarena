import type { DecisionResult } from "../../core/contracts/decision";
import type { LanguageId } from "../../core/contracts/strategy";
import type { LanguageRuntimes, StrategyRequest } from "../../core/sandbox/strategy";
import { Deferred } from "./deferred";
export class DeferredRuntimes implements LanguageRuntimes {
  readonly #languages: readonly LanguageId[];
  readonly #runtimes: Deferred<LanguageRuntimes>;
  constructor(languages: readonly LanguageId[], load: () => Promise<LanguageRuntimes>) {
    this.#languages = languages;
    this.#runtimes = new Deferred(load);
  }
  languages(): LanguageId[] {
    return [...this.#languages];
  }
  supports(language: LanguageId): boolean {
    return this.#languages.includes(language);
  }
  decide(request: StrategyRequest): Promise<DecisionResult> {
    return this.#runtimes.use((runtimes) => runtimes.decide(request));
  }
  cancel(): void {
    void this.#runtimes.whenLoaded((runtimes) => runtimes.cancel());
  }
  dispose(): void {
    void this.#runtimes.whenLoaded((runtimes) => runtimes.dispose());
  }
}
