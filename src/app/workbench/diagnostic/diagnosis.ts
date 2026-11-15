import { type Diagnostic, DiagnosticKind } from "../../../core/contracts/decision";
import type { LanguageId } from "../../../core/contracts/strategy";
export class Diagnosis {
  static of(language: LanguageId, runnable: boolean, found: Diagnostic | undefined): Diagnosis {
    const unsupported = { kind: DiagnosticKind.UNSUPPORTED_LANGUAGE.name, detail: language };
    return new Diagnosis(runnable, runnable ? found : unsupported);
  }
  private constructor(
    private readonly runnable: boolean,
    private readonly shown: Diagnostic | undefined,
  ) {}
  isRunnable(): boolean {
    return this.runnable;
  }
  diagnostic(): Diagnostic | undefined {
    return this.shown;
  }
}
