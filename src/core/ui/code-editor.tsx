import { type RefObject, useEffect, useRef } from "react";
import type { LanguageId } from "../contracts/strategy";
import { type EditorRef, LatestProps, MountedEditor, ProblemKey } from "./editor-session";
import type { EditorProblem, SourceEditor } from "./source-editor";

export type CodeEditorProps = {
  readonly label: string;
  readonly language: LanguageId;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly maxBytes: number;
  readonly onLimit: () => void;
  readonly problem?: EditorProblem | undefined;
};

export function CodeEditor(props: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useSourceEditor(host, props);
  useEditorSync(editor, props);
  return <div className="code-editor" ref={host} />;
}

export function useSourceEditor(
  host: RefObject<HTMLDivElement | null>,
  props: CodeEditorProps,
): EditorRef {
  const editor = useRef<SourceEditor | undefined>(undefined);
  const latest = useRef(props);
  new LatestProps(latest).record(props);
  useEffect(() => new MountedEditor(editor).mount(host, new LatestProps(latest)), [host]);
  return editor;
}

export function useEditorSync(
  editor: EditorRef,
  { label, language, value, problem }: CodeEditorProps,
): void {
  useEffect(() => new MountedEditor(editor).setLabel(label), [editor, label]);
  useEffect(() => new MountedEditor(editor).setLanguage(language), [editor, language]);
  useEffect(() => new MountedEditor(editor).setValue(value), [editor, value]);
  useProblemSync(editor, problem);
}

export function useProblemSync(editor: EditorRef, problem: EditorProblem | undefined): void {
  const key = new ProblemKey(problem).text();
  useEffect(() => new MountedEditor(editor).showProblem(key), [editor, key]);
}
