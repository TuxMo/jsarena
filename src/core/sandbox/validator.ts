import { ACTION_TYPES, type Action, DIRECTIONS } from "../contracts/action";
import {
  DECISION_KINDS,
  type Decision,
  type DecisionResult,
  DIAGNOSTIC_KINDS,
  RESULT_PROBLEMS,
  type ResultProblem,
} from "../contracts/decision";
import { byteLength, type ExecutionLimits, LOG_TRUNCATION_MARKER } from "./limits";

const MAX_TARGET_LENGTH = 64;
const RESULT_KEYS = ["decision", "logs"];
const ACTION_DECISION_KEYS = ["kind", "action"];
const DIAGNOSED_DECISION_KEYS = ["kind", "diagnostic"];
const DIAGNOSTIC_KEYS = ["kind", "detail", "line"];
const RESULT_DIAGNOSTICS: readonly unknown[] = [
  DIAGNOSTIC_KINDS.invalidResult,
  DIAGNOSTIC_KINDS.unsupportedResult,
  DIAGNOSTIC_KINDS.resultTooLarge,
];
const FAULT_DIAGNOSTICS: readonly unknown[] = Object.values(DIAGNOSTIC_KINDS).filter(
  (kind) => !RESULT_DIAGNOSTICS.includes(kind),
);
const ALLOWED_DIAGNOSTICS: ReadonlyMap<unknown, readonly unknown[]> = new Map([
  [DECISION_KINDS.invalid, RESULT_DIAGNOSTICS],
  [DECISION_KINDS.fault, FAULT_DIAGNOSTICS],
]);

type Fields = Readonly<Record<string, unknown>>;

type ActionShape = {
  readonly keys: readonly string[];
  readonly problemWith: (fields: Fields) => ResultProblem | undefined;
};

const ACTION_SHAPES: ReadonlyMap<unknown, ActionShape> = new Map<unknown, ActionShape>([
  [ACTION_TYPES.move, { keys: ["type", "direction"], problemWith: directionProblem }],
  [ACTION_TYPES.attack, { keys: ["type", "target"], problemWith: targetProblem }],
  [ACTION_TYPES.wait, { keys: ["type"], problemWith: () => undefined }],
]);

function directionProblem(fields: Fields): ResultProblem | undefined {
  const known = DIRECTIONS.some((direction) => direction === fields.direction);
  return known ? undefined : RESULT_PROBLEMS.unknownDirection;
}

function targetProblem(fields: Fields): ResultProblem | undefined {
  return isTarget(fields.target) ? undefined : RESULT_PROBLEMS.invalidTarget;
}

export function readDecision(json: string | undefined): Decision {
  if (json === undefined) {
    return invalid(RESULT_PROBLEMS.noResult);
  }
  const parsed = parse(json);
  const problem = parsed.problem ?? problemWith(parsed.value);
  return problem === undefined
    ? { kind: DECISION_KINDS.action, action: parsed.value as Action }
    : invalid(problem);
}

function parse(json: string): { readonly value?: unknown; readonly problem?: ResultProblem } {
  try {
    return { value: JSON.parse(json) };
  } catch {
    return { problem: RESULT_PROBLEMS.notJson };
  }
}

function problemWith(value: unknown): ResultProblem | undefined {
  if (!isFields(value)) {
    return RESULT_PROBLEMS.notAnObject;
  }
  return shapeProblem(value, ACTION_SHAPES.get(value.type));
}

function shapeProblem(fields: Fields, shape: ActionShape | undefined): ResultProblem | undefined {
  if (shape === undefined) {
    return RESULT_PROBLEMS.unknownType;
  }
  return shape.problemWith(fields) ?? unexpectedKeyIn(fields, shape);
}

function unexpectedKeyIn(fields: Fields, shape: ActionShape): ResultProblem | undefined {
  return hasOnly(fields, shape.keys) ? undefined : RESULT_PROBLEMS.unexpectedKey;
}

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTarget(value: unknown): boolean {
  return typeof value === "string" && value.length > 0 && value.length <= MAX_TARGET_LENGTH;
}

function invalid(detail: ResultProblem): Decision {
  return {
    kind: DECISION_KINDS.invalid,
    diagnostic: { kind: DIAGNOSTIC_KINDS.invalidResult, detail },
  };
}

export function readDecisionResult(
  value: unknown,
  limits: ExecutionLimits,
): DecisionResult | undefined {
  if (!isFields(value) || !hasOnly(value, RESULT_KEYS)) {
    return undefined;
  }
  const valid = isDecision(value.decision, limits) && areLogs(value.logs, limits);
  return valid ? (value as DecisionResult) : undefined;
}

function isDecision(value: unknown, limits: ExecutionLimits): boolean {
  if (!isFields(value)) {
    return false;
  }
  if (value.kind === DECISION_KINDS.action) {
    return hasOnly(value, ACTION_DECISION_KEYS) && problemWith(value.action) === undefined;
  }
  const allowed = ALLOWED_DIAGNOSTICS.get(value.kind);
  const shaped = allowed !== undefined && hasOnly(value, DIAGNOSED_DECISION_KEYS);
  return shaped && isDiagnostic(value.diagnostic, allowed, limits);
}

function isDiagnostic(
  value: unknown,
  allowed: readonly unknown[],
  limits: ExecutionLimits,
): boolean {
  if (!isFields(value) || !hasOnly(value, DIAGNOSTIC_KEYS)) {
    return false;
  }
  const known = allowed.includes(value.kind);
  return known && isDetail(value.detail, limits) && isLine(value.line, limits);
}

function isDetail(value: unknown, limits: ExecutionLimits): boolean {
  return typeof value === "string" && value.length <= limits.diagnosticCharacters;
}

function isLine(value: unknown, limits: ExecutionLimits): boolean {
  const line = value as number;
  const inSource = Number.isInteger(value) && line > 0 && line <= limits.sourceBytes + 1;
  return value === undefined || inSource;
}

function areLogs(value: unknown, limits: ExecutionLimits): boolean {
  if (!Array.isArray(value) || !value.every((line) => typeof line === "string")) {
    return false;
  }
  const lines = value.at(-1) === LOG_TRUNCATION_MARKER ? value.slice(0, -1) : value;
  const bytes = lines.reduce((total: number, line: string) => total + byteLength(line), 0);
  return lines.length <= limits.logEntries && bytes <= limits.logBytes;
}

function hasOnly(fields: Fields, allowed: readonly string[]): boolean {
  return Object.keys(fields).every((key) => allowed.includes(key));
}
