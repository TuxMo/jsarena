import type { Action } from "./action";

export const DIAGNOSTIC_KINDS = {
  syntaxError: "syntax-error",
  runtimeError: "runtime-error",
  missingEntry: "missing-entry",
  timeout: "timeout",
  outOfMemory: "out-of-memory",
  stackOverflow: "stack-overflow",
  unsupportedResult: "unsupported-result",
  invalidResult: "invalid-result",
  resultTooLarge: "result-too-large",
  sourceTooLarge: "source-too-large",
  runtimeUnavailable: "runtime-unavailable",
  unsupportedLanguage: "unsupported-language",
  invalidResponse: "invalid-response",
} as const;

export type DiagnosticKind = (typeof DIAGNOSTIC_KINDS)[keyof typeof DIAGNOSTIC_KINDS];

export const RESULT_PROBLEMS = {
  noResult: "no-result",
  notJson: "not-json",
  notAnObject: "not-an-object",
  unknownType: "unknown-type",
  unknownDirection: "unknown-direction",
  invalidTarget: "invalid-target",
  unexpectedKey: "unexpected-key",
} as const;

export type ResultProblem = (typeof RESULT_PROBLEMS)[keyof typeof RESULT_PROBLEMS];

export type Diagnostic = {
  readonly kind: DiagnosticKind;
  readonly detail: string;
  readonly line?: number;
};

export const DECISION_KINDS = {
  action: "action",
  invalid: "invalid",
  fault: "fault",
} as const;

export type ActionDecision = {
  readonly kind: typeof DECISION_KINDS.action;
  readonly action: Action;
};

export type InvalidDecision = {
  readonly kind: typeof DECISION_KINDS.invalid;
  readonly diagnostic: Diagnostic;
};

export type FaultDecision = {
  readonly kind: typeof DECISION_KINDS.fault;
  readonly diagnostic: Diagnostic;
};

export type Decision = ActionDecision | InvalidDecision | FaultDecision;

export type DecisionResult = { readonly decision: Decision; readonly logs: readonly string[] };
