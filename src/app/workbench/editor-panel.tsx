import type { ReactNode } from "react";
import type { Diagnostic } from "../../core/contracts/decision";
import { Language, type LanguageId } from "../../core/contracts/strategy";
import { CodeEditor } from "../../core/ui/code-editor";
import EN from "../../core/ui/locale/en.json";
import { LanguageText } from "../../core/ui/text/languages";
import { Template } from "../../core/ui/text/template";
import type { DraftControls } from "../draft/draft-controls";
import { useFlag } from "../state/use-flag";
import { ShownDiagnostic } from "./diagnostic/shown-diagnostic";
import { MonsterAvatar } from "./monster/monster-avatar";
import { SourceLimit } from "./source-limit";

export type EditorPanelProps = {
  readonly controller: DraftControls;
  readonly diagnostic: Diagnostic | undefined;
  readonly transfer?: ReactNode;
  readonly action?: ReactNode;
};

export function EditorPanel({ controller, diagnostic, transfer, action }: EditorPanelProps) {
  const { strategy } = controller.draft();
  const limited = useFlag();
  const edit = (text: string) => {
    limited.lower();
    controller.edit(text);
  };
  return (
    <section className="card editor-panel" aria-label={EN.workbench.yourStrategy}>
      <div className="panel-head">
        <MonsterAvatar controller={controller} />
        <StrategyLanguage language={strategy.language} />
        {transfer}
        {action}
        <h2 className="editor-title">{EN.workbench.yourStrategy}</h2>
      </div>
      <CodeEditor
        label={EN.workbench.editor}
        language={strategy.language}
        value={strategy.source}
        onChange={edit}
        maxBytes={SourceLimit.DEFAULT.maxBytes()}
        onLimit={() => limited.raise()}
        problem={new ShownDiagnostic(diagnostic).problem()}
      />
      <p className="editor-limit" aria-live="polite">
        {limited.isRaised() ? SourceLimit.DEFAULT.warning() : ""}
      </p>
    </section>
  );
}

export function StrategyLanguage({ language }: { readonly language: LanguageId }) {
  if (language === Language.JAVASCRIPT.name) {
    return;
  }
  const name = new LanguageText(language).name();
  return (
    <span className="language-tag">
      {new Template(EN.workbench.language).fill({ language: name })}
    </span>
  );
}
