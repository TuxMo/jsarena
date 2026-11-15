import { type Diagnostic, DiagnosticKind, type DiagnosticKindName } from "../../contracts/decision";
import { GuestFile } from "./guest-files";

type GuestError = {
  readonly name: string;
  readonly message: string;
  readonly stack?: unknown;
  readonly fileName?: string;
  readonly lineNumber?: unknown;
};
class InterpreterLimit {
  constructor(
    private readonly message: string,
    private readonly kind: DiagnosticKindName,
  ) {}
  diagnosticFor(error: GuestError): Diagnostic | undefined {
    return error.message === this.message ? { kind: this.kind, detail: error.message } : undefined;
  }
}
class GuestErrorKinds {
  private static readonly INTERNAL_ERROR = "InternalError";
  static readonly LIMITS = new GuestErrorKinds([
    new InterpreterLimit("interrupted", DiagnosticKind.TIMEOUT.name),
    new InterpreterLimit("out of memory", DiagnosticKind.OUT_OF_MEMORY.name),
    new InterpreterLimit("stack overflow", DiagnosticKind.STACK_OVERFLOW.name),
  ]);
  private constructor(private readonly members: readonly InterpreterLimit[]) {}
  diagnosticFor(error: GuestError): Diagnostic | undefined {
    const internal = error.name === GuestErrorKinds.INTERNAL_ERROR;
    const diagnostics = internal ? this.members.map((member) => member.diagnosticFor(error)) : [];
    return diagnostics.find((diagnostic) => diagnostic !== undefined);
  }
}
export class GuestErrorReport {
  private static readonly SYNTAX_ERROR = "SyntaxError";
  private static readonly STRATEGY_LINE = /strategy\.js:(\d+)/;
  constructor(private readonly thrown: unknown) {}
  diagnostic(): Diagnostic {
    const thrown = this.thrown;
    if (!this.isGuestError(thrown)) {
      return { kind: DiagnosticKind.RUNTIME_ERROR.name, detail: this.describedValue() };
    }
    return GuestErrorKinds.LIMITS.diagnosticFor(thrown) ?? this.playerDiagnostic(thrown);
  }
  private playerDiagnostic(error: GuestError): Diagnostic {
    const diagnostic = {
      kind: this.playerErrorKind(error),
      detail: `${error.name}: ${error.message}`,
    };
    const line = this.lineOf(error);
    return line === undefined ? diagnostic : { ...diagnostic, line };
  }
  private isGuestError(thrown: unknown): thrown is GuestError {
    const candidate = thrown as Partial<GuestError> | null;
    return typeof candidate?.name === "string" && typeof candidate.message === "string";
  }
  private describedValue(): string {
    const thrown = this.thrown;
    return typeof thrown === "string" ? thrown : (JSON.stringify(thrown) ?? String(thrown));
  }
  private playerErrorKind(error: GuestError): DiagnosticKindName {
    const strategy = GuestFile.STRATEGY.owns(error.fileName);
    const isParseFailure = error.name === GuestErrorReport.SYNTAX_ERROR && strategy;
    return isParseFailure ? DiagnosticKind.SYNTAX_ERROR.name : DiagnosticKind.RUNTIME_ERROR.name;
  }
  private lineOf(error: GuestError): number | undefined {
    const strategy = GuestFile.STRATEGY.owns(error.fileName);
    const own = strategy ? this.lineNumberOf(error.lineNumber) : undefined;
    const stacked = GuestErrorReport.STRATEGY_LINE.exec(String(error.stack ?? ""));
    return own ?? this.lineNumberOf(Number(stacked?.[1]));
  }
  private lineNumberOf(value: unknown): number | undefined {
    return Number.isInteger(value) && (value as number) > 0 ? (value as number) : undefined;
  }
}
