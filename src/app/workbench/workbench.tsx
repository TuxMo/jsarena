import { type ReactNode, useState } from "react";
import { DIAGNOSTIC_KINDS, type Diagnostic } from "../../core/contracts/decision";
import { DEFAULT_LIMITS } from "../../core/sandbox/limits";
import type { Draft } from "../../core/storage/draft";
import { CodeEditor } from "../../core/ui/code-editor";
import { DiagnosticPanel } from "../../core/ui/diagnostic-panel";
import { EN } from "../../core/ui/locale/en";
import type { EditorProblem } from "../../core/ui/source-editor";
import { languageName, uiText } from "../../core/ui/text";
import type { DraftController } from "../use-draft";
import { MonsterCard } from "./monster-card";
import { PlayerApiPanel } from "./player-api-panel";

const LAST_VERSION = 1;

export type WorkbenchProps = {
  readonly controller: DraftController;
  readonly diagnostic: Diagnostic | undefined;
  readonly runnable: boolean;
  readonly status: string;
  readonly actions: ReactNode;
};

export function Workbench(props: WorkbenchProps) {
  const { controller, status, actions } = props;
  const { draft } = controller;
  const diagnostic = shownDiagnostic(props);
  const [limited, setLimited] = useState(false);
  const edit = (text: string) => {
    setLimited(false);
    controller.edit(text);
  };
  return (
    <div className="workbench">
      <MonsterCard controller={controller} />
      <p className="language-tag">
        {uiText(EN.workbench.language, { language: languageName(draft.strategy.language) })}
      </p>
      <CodeEditor
        label={EN.workbench.editor}
        language={draft.strategy.language}
        value={draft.strategy.source}
        onChange={edit}
        maxBytes={DEFAULT_LIMITS.sourceBytes}
        onLimit={() => setLimited(true)}
        problem={problemOf(diagnostic)}
      />
      <p className="editor-limit" aria-live="polite">
        {limited ? EN.workbench.tooLong : ""}
      </p>
      <div className="button-row toolbar">
        {actions}
        <RestoreButton draft={draft} onRestore={controller.restore} />
      </div>
      <p className="run-status" role="status">
        {status}
      </p>
      <DiagnosticPanel diagnostic={diagnostic} language={draft.strategy.language} />
      <PlayerApiPanel />
    </div>
  );
}

function RestoreButton({
  draft,
  onRestore,
}: {
  readonly draft: Draft;
  readonly onRestore: () => void;
}) {
  const restore = (button: HTMLButtonElement) => {
    keepFocusNearby(button, draft.history.length === LAST_VERSION);
    onRestore();
  };
  return draft.history.length === 0 ? null : (
    <button type="button" onClick={(event) => restore(event.currentTarget)}>
      {EN.workbench.restore}
    </button>
  );
}

function shownDiagnostic({
  controller,
  diagnostic,
  runnable,
}: WorkbenchProps): Diagnostic | undefined {
  const { language } = controller.draft.strategy;
  return runnable ? diagnostic : { kind: DIAGNOSTIC_KINDS.unsupportedLanguage, detail: language };
}

function problemOf(diagnostic: Diagnostic | undefined): EditorProblem | undefined {
  return diagnostic?.line === undefined
    ? undefined
    : { line: diagnostic.line, message: diagnostic.detail };
}

function keepFocusNearby(button: HTMLButtonElement, leaving: boolean): void {
  if (leaving) {
    button.parentElement?.querySelector("button")?.focus();
  }
}
