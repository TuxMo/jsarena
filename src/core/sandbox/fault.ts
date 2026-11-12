import { DECISION_KINDS, type DecisionResult, type DiagnosticKind } from "../contracts/decision";

export function faultResult(kind: DiagnosticKind, detail: string): DecisionResult {
  return { decision: { kind: DECISION_KINDS.fault, diagnostic: { kind, detail } }, logs: [] };
}
