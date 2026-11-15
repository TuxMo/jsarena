import { DiagnosticKind, type DiagnosticKindName } from "../../../../core/contracts/decision";

export class LimitDiagnostics {
  static readonly ALL = new LimitDiagnostics([
    DiagnosticKind.TIMEOUT.name,
    DiagnosticKind.OUT_OF_MEMORY.name,
    DiagnosticKind.STACK_OVERFLOW.name,
    DiagnosticKind.RESULT_TOO_LARGE.name,
    DiagnosticKind.SOURCE_TOO_LARGE.name,
  ]);

  private constructor(private readonly kinds: readonly DiagnosticKindName[]) {}

  contains(kind: DiagnosticKindName): boolean {
    return this.kinds.includes(kind);
  }
}
