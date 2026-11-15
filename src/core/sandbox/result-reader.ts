import { DecisionKind, type DecisionResult, DiagnosticKinds } from "../contracts/decision";
import { ActionShapes, Payload } from "./decision-reader";
import type { ExecutionLimits } from "./limits";
import { LogMarker } from "./log-book";

class DiagnosticPayload {
  private static readonly KEYS = ["kind", "detail", "line"];
  constructor(
    private readonly payload: Payload,
    private readonly limits: ExecutionLimits,
  ) {}
  isValid(resultProblem: boolean): boolean {
    if (!this.payload.hasOnly(DiagnosticPayload.KEYS)) {
      return false;
    }
    const kind = DiagnosticKinds.ALL.find(this.payload.at("kind"));
    const known = kind?.isResultProblem() === resultProblem;
    return (
      known && this.isDetail(this.payload.at("detail")) && this.isLine(this.payload.at("line"))
    );
  }
  private isDetail(value: unknown): boolean {
    const { diagnosticCharacters } = this.limits.values();
    return typeof value === "string" && value.length <= diagnosticCharacters;
  }
  private isLine(value: unknown): boolean {
    const { sourceBytes } = this.limits.values();
    const line = value as number;
    const inSource = Number.isInteger(value) && line > 0 && line <= sourceBytes + 1;
    return value === undefined || inSource;
  }
}
class DecisionPayload {
  private static readonly ACTION_KEYS = ["kind", "action"];
  private static readonly DIAGNOSED_KEYS = ["kind", "diagnostic"];
  constructor(
    private readonly payload: Payload,
    private readonly limits: ExecutionLimits,
  ) {}
  isValid(): boolean {
    const kind = this.payload.isRecord() ? this.payload.at("kind") : undefined;
    if (kind === DecisionKind.ACTION.name) {
      return this.isAction();
    }
    return this.isDiagnosed(kind);
  }
  private isAction(): boolean {
    const shaped = this.payload.hasOnly(DecisionPayload.ACTION_KEYS);
    return shaped && ActionShapes.ALL.problemIn(this.payload.at("action")) === undefined;
  }
  private isDiagnosed(kind: unknown): boolean {
    const invalid = kind === DecisionKind.INVALID.name;
    const known = invalid || kind === DecisionKind.FAULT.name;
    const shaped = known && this.payload.hasOnly(DecisionPayload.DIAGNOSED_KEYS);
    return shaped && this.diagnostic().isValid(invalid);
  }
  private diagnostic(): DiagnosticPayload {
    return new DiagnosticPayload(new Payload(this.payload.at("diagnostic")), this.limits);
  }
}
export class ResultReader {
  private static readonly KEYS = ["decision", "logs"];
  constructor(private readonly limits: ExecutionLimits) {}
  read(value: unknown): DecisionResult | undefined {
    const payload = new Payload(value);
    if (!payload.hasOnly(ResultReader.KEYS)) {
      return undefined;
    }
    const valid = this.isDecision(payload.at("decision")) && this.areLogs(payload.at("logs"));
    return valid ? (value as DecisionResult) : undefined;
  }
  private isDecision(value: unknown): boolean {
    return new DecisionPayload(new Payload(value), this.limits).isValid();
  }
  private areLogs(value: unknown): boolean {
    return this.isText(value) && this.limits.admitsLogs(this.withoutMarker(value));
  }
  private isText(value: unknown): value is readonly string[] {
    return Array.isArray(value) && value.every((line) => typeof line === "string");
  }
  private withoutMarker(lines: readonly string[]): readonly string[] {
    return LogMarker.TRUNCATED.matches(lines.at(-1)) ? lines.slice(0, -1) : lines;
  }
}
