import { DECISION_KINDS, type DecisionResult, DIAGNOSTIC_KINDS } from "../contracts/decision";
import type { LanguageId } from "../contracts/strategy";
import { faultResult } from "./fault";
import type { ExecutionLimits } from "./limits";
import type { RunRequest, SourceSandbox } from "./protocol";
import { readDecisionResult } from "./validator";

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
    const result = readDecisionResult(answer, this.#settings.limits) ?? this.#rejected();
    return crashed(result) ? this.#replaced(result) : result;
  }

  cancel(): void {
    this.#runtime?.cancel();
  }

  dispose(): void {
    this.#runtime?.dispose();
    this.#runtime = undefined;
  }

  #rejected(): DecisionResult {
    return faultResult(DIAGNOSTIC_KINDS.invalidResponse, this.#settings.language);
  }

  #replaced(result: DecisionResult): DecisionResult {
    this.dispose();
    return result;
  }

  #started(): SourceSandbox {
    this.#runtime ??= this.#settings.factory();
    return this.#runtime;
  }
}

function crashed({ decision }: DecisionResult): boolean {
  return (
    decision.kind === DECISION_KINDS.fault &&
    decision.diagnostic.kind === DIAGNOSTIC_KINDS.invalidResponse
  );
}
