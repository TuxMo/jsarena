import type { Action } from "./action";

export class DiagnosticKind<Name extends string = string> {
  static readonly SYNTAX_ERROR = new DiagnosticKind("syntax-error");
  static readonly RUNTIME_ERROR = new DiagnosticKind("runtime-error");
  static readonly MISSING_ENTRY = new DiagnosticKind("missing-entry");
  static readonly TIMEOUT = new DiagnosticKind("timeout");
  static readonly OUT_OF_MEMORY = new DiagnosticKind("out-of-memory");
  static readonly STACK_OVERFLOW = new DiagnosticKind("stack-overflow");
  static readonly UNSUPPORTED_RESULT = new DiagnosticKind("unsupported-result", true);
  static readonly INVALID_RESULT = new DiagnosticKind("invalid-result", true);
  static readonly RESULT_TOO_LARGE = new DiagnosticKind("result-too-large", true);
  static readonly SOURCE_TOO_LARGE = new DiagnosticKind("source-too-large");
  static readonly RUNTIME_UNAVAILABLE = new DiagnosticKind("runtime-unavailable");
  static readonly UNSUPPORTED_LANGUAGE = new DiagnosticKind("unsupported-language");
  static readonly INVALID_RESPONSE = new DiagnosticKind("invalid-response");

  private constructor(
    readonly name: Name,
    private readonly concernsResult = false,
  ) {}

  equals(other: DiagnosticKind): boolean {
    return this.name === other.name;
  }

  isResultProblem(): boolean {
    return this.concernsResult;
  }
}

export type DiagnosticKindName =
  | typeof DiagnosticKind.SYNTAX_ERROR.name
  | typeof DiagnosticKind.RUNTIME_ERROR.name
  | typeof DiagnosticKind.MISSING_ENTRY.name
  | typeof DiagnosticKind.TIMEOUT.name
  | typeof DiagnosticKind.OUT_OF_MEMORY.name
  | typeof DiagnosticKind.STACK_OVERFLOW.name
  | typeof DiagnosticKind.UNSUPPORTED_RESULT.name
  | typeof DiagnosticKind.INVALID_RESULT.name
  | typeof DiagnosticKind.RESULT_TOO_LARGE.name
  | typeof DiagnosticKind.SOURCE_TOO_LARGE.name
  | typeof DiagnosticKind.RUNTIME_UNAVAILABLE.name
  | typeof DiagnosticKind.UNSUPPORTED_LANGUAGE.name
  | typeof DiagnosticKind.INVALID_RESPONSE.name;

export class DiagnosticKinds {
  static readonly ALL = new DiagnosticKinds([
    DiagnosticKind.SYNTAX_ERROR,
    DiagnosticKind.RUNTIME_ERROR,
    DiagnosticKind.MISSING_ENTRY,
    DiagnosticKind.TIMEOUT,
    DiagnosticKind.OUT_OF_MEMORY,
    DiagnosticKind.STACK_OVERFLOW,
    DiagnosticKind.UNSUPPORTED_RESULT,
    DiagnosticKind.INVALID_RESULT,
    DiagnosticKind.RESULT_TOO_LARGE,
    DiagnosticKind.SOURCE_TOO_LARGE,
    DiagnosticKind.RUNTIME_UNAVAILABLE,
    DiagnosticKind.UNSUPPORTED_LANGUAGE,
    DiagnosticKind.INVALID_RESPONSE,
  ]);

  private constructor(private readonly members: readonly DiagnosticKind<DiagnosticKindName>[]) {}

  names(): DiagnosticKindName[] {
    return this.members.map((member) => member.name);
  }

  find(name: unknown): DiagnosticKind<DiagnosticKindName> | undefined {
    return this.members.find((member) => member.name === name);
  }
}

export class ResultProblem<Name extends string = string> {
  static readonly NO_RESULT = new ResultProblem("no-result");
  static readonly NOT_JSON = new ResultProblem("not-json");
  static readonly NOT_AN_OBJECT = new ResultProblem("not-an-object");
  static readonly UNKNOWN_TYPE = new ResultProblem("unknown-type");
  static readonly UNKNOWN_DIRECTION = new ResultProblem("unknown-direction");
  static readonly INVALID_TARGET = new ResultProblem("invalid-target");
  static readonly UNEXPECTED_KEY = new ResultProblem("unexpected-key");

  private constructor(readonly name: Name) {}

  equals(other: ResultProblem): boolean {
    return this.name === other.name;
  }
}

export type ResultProblemName =
  | typeof ResultProblem.NO_RESULT.name
  | typeof ResultProblem.NOT_JSON.name
  | typeof ResultProblem.NOT_AN_OBJECT.name
  | typeof ResultProblem.UNKNOWN_TYPE.name
  | typeof ResultProblem.UNKNOWN_DIRECTION.name
  | typeof ResultProblem.INVALID_TARGET.name
  | typeof ResultProblem.UNEXPECTED_KEY.name;

export type Diagnostic = {
  readonly kind: DiagnosticKindName;
  readonly detail: string;
  readonly line?: number;
};

export class DecisionKind<Name extends string = string> {
  static readonly ACTION = new DecisionKind("action");
  static readonly INVALID = new DecisionKind("invalid");
  static readonly FAULT = new DecisionKind("fault");

  private constructor(readonly name: Name) {}

  equals(other: DecisionKind): boolean {
    return this.name === other.name;
  }
}

export type ActionDecision = {
  readonly kind: typeof DecisionKind.ACTION.name;
  readonly action: Action;
};
export type InvalidDecision = {
  readonly kind: typeof DecisionKind.INVALID.name;
  readonly diagnostic: Diagnostic;
};
export type FaultDecision = {
  readonly kind: typeof DecisionKind.FAULT.name;
  readonly diagnostic: Diagnostic;
};
export type Decision = ActionDecision | InvalidDecision | FaultDecision;
export type DecisionResult = { readonly decision: Decision; readonly logs: readonly string[] };
