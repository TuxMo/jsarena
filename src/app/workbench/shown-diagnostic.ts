import { DIAGNOSTIC_KINDS, type Diagnostic } from "../../core/contracts/decision";
import type { LanguageId } from "../../core/contracts/strategy";
import type { EditorProblem } from "../../core/ui/source-editor";

export function shownDiagnostic(
  language: LanguageId,
  runnable: boolean,
  diagnostic: Diagnostic | undefined,
): Diagnostic | undefined {
  return runnable ? diagnostic : { kind: DIAGNOSTIC_KINDS.unsupportedLanguage, detail: language };
}

export function problemOf(diagnostic: Diagnostic | undefined): EditorProblem | undefined {
  return diagnostic?.line === undefined
    ? undefined
    : { line: diagnostic.line, message: diagnostic.detail };
}
