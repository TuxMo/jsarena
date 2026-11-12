import { type RefObject, useEffect, useRef } from "react";
import type { LanguageId } from "../contracts/strategy";
import { type EditorProblem, SourceEditor, type SourceEditorSettings } from "./source-editor";

export type CodeEditorProps = {
  readonly label: string;
  readonly language: LanguageId;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly maxBytes: number;
  readonly onLimit: () => void;
  readonly problem?: EditorProblem | undefined;
};

type EditorRef = RefObject<SourceEditor | undefined>;

export function CodeEditor(props: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useSourceEditor(host, props);
  useEditorSync(editor, props);
  return <div className="code-editor" ref={host} />;
}

function useSourceEditor(
  host: RefObject<HTMLDivElement | null>,
  props: CodeEditorProps,
): EditorRef {
  const editor = useRef<SourceEditor | undefined>(undefined);
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    const created = new SourceEditor(host.current as HTMLDivElement, initialSettings(latest));
    editor.current = created;
    return () => created.destroy();
  }, [host]);
  return editor;
}

function useEditorSync(
  editor: EditorRef,
  { label, language, value, problem }: CodeEditorProps,
): void {
  useEffect(() => mounted(editor).setLabel(label), [editor, label]);
  useEffect(() => mounted(editor).setLanguage(language), [editor, language]);
  useEffect(() => mounted(editor).setValue(value), [editor, value]);
  useProblemSync(editor, problem);
}
function useProblemSync(editor: EditorRef, problem: EditorProblem | undefined): void {
  const key = JSON.stringify(problem ?? null);
  useEffect(() => mounted(editor).setProblem(problemFrom(key)), [editor, key]);
}
function problemFrom(key: string): EditorProblem | undefined {
  return (JSON.parse(key) as EditorProblem | null) ?? undefined;
}

function mounted(editor: EditorRef): SourceEditor {
  return editor.current as SourceEditor;
}

function initialSettings(latest: RefObject<CodeEditorProps>): SourceEditorSettings {
  const { label, language, value, maxBytes } = latest.current;
  const onChange = (text: string) => latest.current.onChange(text);
  return { label, language, value, maxBytes, onChange, onLimit: () => latest.current.onLimit() };
}
