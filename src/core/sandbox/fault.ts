import {
  DecisionKind,
  type DecisionResult,
  type Diagnostic,
  type DiagnosticKindName,
  type FaultDecision,
  type InvalidDecision,
} from "../contracts/decision";
export class Fault {
  constructor(private readonly diagnostic: Diagnostic) {}
  static of(kind: DiagnosticKindName, detail: string): Fault {
    return new Fault({ kind, detail });
  }
  toDecision(): FaultDecision {
    return { kind: DecisionKind.FAULT.name, diagnostic: this.diagnostic };
  }
  toResult(): DecisionResult {
    return { decision: this.toDecision(), logs: [] };
  }
}
export class InvalidResult {
  constructor(private readonly diagnostic: Diagnostic) {}
  toDecision(): InvalidDecision {
    return { kind: DecisionKind.INVALID.name, diagnostic: this.diagnostic };
  }
}
