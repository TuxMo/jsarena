import { DIAGNOSTIC_KINDS, type Diagnostic, type DiagnosticKind } from "../../contracts/decision";

export const STRATEGY_FILE = "strategy.js";

type GuestError = {
  readonly name: string;
  readonly message: string;
  readonly stack?: unknown;
  readonly fileName?: string;
  readonly lineNumber?: unknown;
};

const INTERNAL_KINDS: ReadonlyMap<string, DiagnosticKind> = new Map([
  ["interrupted", DIAGNOSTIC_KINDS.timeout],
  ["out of memory", DIAGNOSTIC_KINDS.outOfMemory],
  ["stack overflow", DIAGNOSTIC_KINDS.stackOverflow],
]);

const STRATEGY_LINE = /strategy\.js:(\d+)/;

export function diagnoseGuestError(thrown: unknown): Diagnostic {
  if (!isGuestError(thrown)) {
    return { kind: DIAGNOSTIC_KINDS.runtimeError, detail: describeValue(thrown) };
  }
  return internalDiagnostic(thrown) ?? playerDiagnostic(thrown);
}

function internalDiagnostic(error: GuestError): Diagnostic | undefined {
  const kind = error.name === "InternalError" ? INTERNAL_KINDS.get(error.message) : undefined;
  return kind === undefined ? undefined : { kind, detail: error.message };
}

function playerDiagnostic(error: GuestError): Diagnostic {
  const diagnostic = { kind: playerErrorKind(error), detail: `${error.name}: ${error.message}` };
  return withLine(diagnostic, lineOf(error));
}

function isGuestError(thrown: unknown): thrown is GuestError {
  const candidate = thrown as Partial<GuestError> | null;
  return typeof candidate?.name === "string" && typeof candidate.message === "string";
}

function describeValue(thrown: unknown): string {
  return typeof thrown === "string" ? thrown : (JSON.stringify(thrown) ?? String(thrown));
}

function playerErrorKind(error: GuestError): DiagnosticKind {
  const isParseFailure = error.name === "SyntaxError" && error.fileName === STRATEGY_FILE;
  return isParseFailure ? DIAGNOSTIC_KINDS.syntaxError : DIAGNOSTIC_KINDS.runtimeError;
}

function lineOf(error: GuestError): number | undefined {
  const own = error.fileName === STRATEGY_FILE ? lineNumberOf(error.lineNumber) : undefined;
  return own ?? lineNumberOf(Number(STRATEGY_LINE.exec(String(error.stack ?? ""))?.[1]));
}

function lineNumberOf(value: unknown): number | undefined {
  return Number.isInteger(value) && (value as number) > 0 ? (value as number) : undefined;
}

function withLine(diagnostic: Diagnostic, line: number | undefined): Diagnostic {
  return line === undefined ? diagnostic : { ...diagnostic, line };
}
