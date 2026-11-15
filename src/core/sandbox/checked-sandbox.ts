import {
  DecisionKind,
  type DecisionResult,
  type Diagnostic,
  DiagnosticKind,
} from "../contracts/decision";
import type { LanguageId } from "../contracts/strategy";
import { Fault } from "./fault";
import type { ExecutionLimits } from "./limits";
import type { RunRequest, SourceSandbox } from "./protocol";
import { ResultReader } from "./result-reader";
export type CheckedSandboxSettings = {
  readonly language: LanguageId;
  readonly factory: () => SourceSandbox;
  readonly limits: ExecutionLimits;
};
export class CheckedSandbox implements SourceSandbox {
  readonly #settings: CheckedSandboxSettings;
  #runtime: SourceSandbox | undefined;
  constructor(settings: CheckedSandboxSettings) {
    this.#settings = settings;
  }
  async decide(request: RunRequest): Promise<DecisionResult> {
    const answer: unknown = await this.#started().decide(request);
    const result = new ResultReader(this.#settings.limits).read(answer) ?? this.#rejected();
    return this.#crashed(result) ? this.#replaced(result) : result;
  }
  cancel(): void {
    this.#runtime?.cancel();
  }
  dispose(): void {
    this.#runtime?.dispose();
    this.#runtime = undefined;
  }
  #rejected(): DecisionResult {
    return Fault.of(DiagnosticKind.INVALID_RESPONSE.name, this.#settings.language).toResult();
  }
  #replaced(result: DecisionResult): DecisionResult {
    this.dispose();
    return result;
  }
  #started(): SourceSandbox {
    this.#runtime ??= this.#settings.factory();
    return this.#runtime;
  }
  #crashed({ decision }: DecisionResult): boolean {
    return decision.kind === DecisionKind.FAULT.name && this.#isCrash(decision.diagnostic);
  }
  #isCrash(diagnostic: Diagnostic): boolean {
    return diagnostic.kind === DiagnosticKind.INVALID_RESPONSE.name;
  }
}
