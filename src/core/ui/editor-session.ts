import type { RefObject } from "react";
import type { LanguageId } from "../contracts/strategy";
import type { CodeEditorProps } from "./code-editor";
import { type EditorProblem, SourceEditor, type SourceEditorSettings } from "./source-editor";

export type EditorRef = RefObject<SourceEditor | undefined>;

export class ProblemKey {
  constructor(private readonly problem: EditorProblem | undefined) {}

  text(): string {
    return JSON.stringify(this.problem ?? null);
  }
}

export class LatestProps {
  constructor(private readonly latest: RefObject<CodeEditorProps>) {}

  record(props: CodeEditorProps): void {
    this.latest.current = props;
  }

  settings(): SourceEditorSettings {
    const { label, language, value, maxBytes } = this.current();
    return {
      label,
      language,
      value,
      maxBytes,
      onChange: (text) => this.current().onChange(text),
      onLimit: () => this.current().onLimit(),
    };
  }

  private current(): CodeEditorProps {
    return this.latest.current;
  }
}

export class MountedEditor {
  constructor(private readonly editor: EditorRef) {}

  mount(host: RefObject<HTMLDivElement | null>, latest: LatestProps): () => void {
    const created = new SourceEditor(host.current as HTMLDivElement, latest.settings());
    this.editor.current = created;
    return () => created.destroy();
  }

  setLabel(label: string): void {
    this.current().setLabel(label);
  }

  setLanguage(language: LanguageId): void {
    this.current().setLanguage(language);
  }

  setValue(value: string): void {
    this.current().setValue(value);
  }

  showProblem(key: string): void {
    const problem = JSON.parse(key) as EditorProblem | null;
    this.current().setProblem(problem ?? undefined);
  }

  private current(): SourceEditor {
    return this.editor.current as SourceEditor;
  }
}
