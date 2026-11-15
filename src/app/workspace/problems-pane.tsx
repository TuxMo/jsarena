import type { Diagnostic } from "../../core/contracts/decision";
import type { LanguageId } from "../../core/contracts/strategy";
import { DiagnosticPanel } from "../../core/ui/diagnostic-panel";
import EN from "../../core/ui/locale/en.json";

export type ProblemsPaneProps = {
  readonly diagnostic: Diagnostic | undefined;
  readonly language: LanguageId;
};

export function ProblemsPane({ diagnostic, language }: ProblemsPaneProps) {
  return diagnostic === undefined ? (
    <p>{EN.drawer.noProblems}</p>
  ) : (
    <DiagnosticPanel diagnostic={diagnostic} language={language} />
  );
}
