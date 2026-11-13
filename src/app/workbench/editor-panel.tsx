import { type ReactNode, useState } from "react";
import type { Diagnostic } from "../../core/contracts/decision";
import { DEFAULT_LIMITS } from "../../core/sandbox/limits";
import { CodeEditor } from "../../core/ui/code-editor";
import { EN } from "../../core/ui/locale/en";
import { languageName, uiText } from "../../core/ui/text";
import type { DraftController } from "../use-draft";
import { MonsterAvatar } from "./monster-avatar";
import { problemOf } from "./shown-diagnostic";

export type EditorPanelProps = {
  readonly controller: DraftController;
  readonly diagnostic: Diagnostic | undefined;
  readonly transfer?: ReactNode;
};

export function EditorPanel({ controller, diagnostic, transfer }: EditorPanelProps) {
  const { strategy } = controller.draft;
  const [limited, setLimited] = useState(false);
  const edit = (text: string) => {
    setLimited(false);
    controller.edit(text);
  };
  return (
    <section className="card editor-panel" aria-label={EN.workbench.yourStrategy}>
      <div className="panel-head">
        <MonsterAvatar controller={controller} />
        <span className="language-tag">
          {uiText(EN.workbench.language, { language: languageName(strategy.language) })}
        </span>
        {transfer}
      </div>
      <CodeEditor
        label={EN.workbench.editor}
        language={strategy.language}
        value={strategy.source}
        onChange={edit}
        maxBytes={DEFAULT_LIMITS.sourceBytes}
        onLimit={() => setLimited(true)}
        problem={problemOf(diagnostic)}
      />
      <p className="editor-limit" aria-live="polite">
        {limited ? EN.workbench.tooLong : ""}
      </p>
    </section>
  );
}
