import type { Diagnostic } from "../contracts/decision";
import type { LanguageId } from "../contracts/strategy";
import { DiagnosticDescriber, PlayerMessage } from "./text/diagnostics";

export type DiagnosticPanelProps = {
  readonly diagnostic: Diagnostic | undefined;
  readonly language?: LanguageId;
};

export function DiagnosticPanel({ diagnostic, language }: DiagnosticPanelProps) {
  if (diagnostic === undefined) {
    return null;
  }
  const text = new DiagnosticDescriber(language).describe(diagnostic);
  const message = new PlayerMessage(diagnostic, text);
  return (
    <div className="diagnostic" role="alert">
      <h3>{text.title}</h3>
      <p>{text.explanation}</p>
      {message.isShown() && (
        <p>
          <code>{message.text()}</code>
        </p>
      )}
      <p className="diagnostic-recovery">{text.recovery}</p>
    </div>
  );
}
