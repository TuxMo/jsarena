import { DIAGNOSTIC_KINDS, type Diagnostic, type DiagnosticKind } from "../contracts/decision";
import type { LanguageId } from "../contracts/strategy";
import { EN } from "./locale/en";
import { type DiagnosticText, describeDiagnostic, uiText } from "./text";

const PLAYER_MESSAGE_KINDS: ReadonlySet<DiagnosticKind> = new Set([
  DIAGNOSTIC_KINDS.syntaxError,
  DIAGNOSTIC_KINDS.runtimeError,
]);

export type DiagnosticPanelProps = {
  readonly diagnostic: Diagnostic | undefined;
  readonly language?: LanguageId;
};

export function DiagnosticPanel({ diagnostic, language }: DiagnosticPanelProps) {
  if (diagnostic === undefined) {
    return null;
  }
  const text = describeDiagnostic(diagnostic, language);
  return (
    <div className="diagnostic" role="alert">
      <h3>{text.title}</h3>
      <p>{text.explanation}</p>
      {PLAYER_MESSAGE_KINDS.has(diagnostic.kind) && (
        <p>
          <code>{playerMessage(diagnostic, text)}</code>
        </p>
      )}
      <p className="diagnostic-recovery">{text.recovery}</p>
    </div>
  );
}

function playerMessage({ detail }: Diagnostic, { location }: DiagnosticText): string {
  return location === undefined ? detail : uiText(EN.locatedDetail, { location, detail });
}
