import {
  DECISION_KINDS,
  type Decision,
  DIAGNOSTIC_KINDS,
  type Diagnostic,
} from "../../contracts/decision";
import type { ExecutionLimits } from "../limits";
import { readDecision } from "../validator";
import { INVOCATION_OUTCOMES, type InvocationOutcome, RESULT_PREFIX } from "./prelude";

const ENTRY_POINT = "decide";

const BARE_OUTCOMES: ReadonlyMap<unknown, InvocationOutcome> = new Map(
  Object.values(INVOCATION_OUTCOMES).map((outcome) => [outcome, { outcome }]),
);

export function readInvocation(value: unknown): InvocationOutcome | undefined {
  if (typeof value === "string" && value.startsWith(RESULT_PREFIX)) {
    return { outcome: INVOCATION_OUTCOMES.result, json: value.slice(RESULT_PREFIX.length) };
  }
  return BARE_OUTCOMES.get(value);
}

type OutcomeReader = (invocation: InvocationOutcome, limits: ExecutionLimits) => Decision;

const OUTCOME_DECISIONS: Readonly<Record<InvocationOutcome["outcome"], OutcomeReader>> = {
  [INVOCATION_OUTCOMES.missing]: () => fault(DIAGNOSTIC_KINDS.missingEntry, ENTRY_POINT),
  [INVOCATION_OUTCOMES.async]: () =>
    invalid({ kind: DIAGNOSTIC_KINDS.unsupportedResult, detail: ENTRY_POINT }),
  [INVOCATION_OUTCOMES.tooLarge]: (_invocation, limits) =>
    invalid({ kind: DIAGNOSTIC_KINDS.resultTooLarge, detail: String(limits.resultBytes) }),
  [INVOCATION_OUTCOMES.result]: (invocation) => readDecision(invocation.json),
};

export function invocationDecision(value: unknown, limits: ExecutionLimits): Decision {
  const invocation = readInvocation(value);
  return invocation === undefined
    ? fault(DIAGNOSTIC_KINDS.invalidResponse, ENTRY_POINT)
    : OUTCOME_DECISIONS[invocation.outcome](invocation, limits);
}

function fault(kind: Diagnostic["kind"], detail: string): Decision {
  return { kind: DECISION_KINDS.fault, diagnostic: { kind, detail } };
}

function invalid(diagnostic: Diagnostic): Decision {
  return { kind: DECISION_KINDS.invalid, diagnostic };
}
