import type { Diagnostic } from "../../../core/contracts/decision";
import type { EditorProblem } from "../../../core/ui/source-editor";
export class ShownDiagnostic {
  constructor(private readonly shown: Diagnostic | undefined) {}
  problem(): EditorProblem | undefined {
    return this.shown?.line === undefined
      ? undefined
      : { line: this.shown.line, message: this.shown.detail };
  }
}
