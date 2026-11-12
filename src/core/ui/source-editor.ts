import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, defaultHighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { type Diagnostic, setDiagnostics } from "@codemirror/lint";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import { EditorView, highlightActiveLine, keymap, lineNumbers } from "@codemirror/view";
import { LANGUAGES, type LanguageId } from "../contracts/strategy";
import { byteLength } from "../sandbox/limits";

const GRAMMARS: ReadonlyMap<LanguageId, () => Extension> = new Map([
  [LANGUAGES.javascript, javascript],
]);

export type EditorProblem = { readonly line: number; readonly message: string };

export type SourceEditorSettings = {
  readonly label: string;
  readonly language: LanguageId;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly maxBytes: number;
  readonly onLimit: () => void;
};

const KEYBOARD_REACHABLE = EditorView.contentAttributes.of({ tabindex: "0" });

type Compartments = { readonly label: Compartment; readonly grammar: Compartment };

export class SourceEditor {
  readonly #view: EditorView;
  readonly #compartments: Compartments = { label: new Compartment(), grammar: new Compartment() };

  constructor(parent: HTMLElement, settings: SourceEditorSettings) {
    const { label, grammar } = this.#compartments;
    const extensions = [
      label.of(labelFor(settings.label)),
      KEYBOARD_REACHABLE,
      grammar.of(grammarFor(settings.language)),
      sizeLimit(settings),
      ...baseExtensions(settings.onChange),
    ];
    this.#view = new EditorView({
      parent,
      state: EditorState.create({ doc: settings.value, extensions }),
    });
  }

  setLabel(label: string): void {
    this.#view.dispatch({ effects: this.#compartments.label.reconfigure(labelFor(label)) });
  }

  setLanguage(language: LanguageId): void {
    this.#view.dispatch({ effects: this.#compartments.grammar.reconfigure(grammarFor(language)) });
  }

  setValue(value: string): void {
    const { doc } = this.#view.state;
    if (doc.toString() !== value) {
      this.#view.dispatch({ changes: { from: 0, to: doc.length, insert: value } });
    }
  }

  setProblem(problem: EditorProblem | undefined): void {
    const { state } = this.#view;
    this.#view.dispatch(setDiagnostics(state, diagnosticsFor(state, problem)));
  }

  destroy(): void {
    this.#view.destroy();
  }
}

function sizeLimit({ maxBytes, onLimit }: SourceEditorSettings): Extension {
  return EditorState.changeFilter.of((transaction) => {
    const fits = byteLength(transaction.newDoc.toString()) <= maxBytes;
    if (!fits) {
      onLimit();
    }
    return fits;
  });
}

function labelFor(label: string): Extension {
  return EditorView.contentAttributes.of({ "aria-label": label });
}

function grammarFor(language: LanguageId): Extension {
  return GRAMMARS.get(language)?.() ?? [];
}

function baseExtensions(onChange: (value: string) => void): Extension[] {
  return [
    lineNumbers(),
    history(),
    bracketMatching(),
    highlightActiveLine(),
    syntaxHighlighting(defaultHighlightStyle),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChange(update.state.doc.toString());
      }
    }),
  ];
}

function diagnosticsFor(state: EditorState, problem: EditorProblem | undefined): Diagnostic[] {
  const outside = problem === undefined || problem.line < 1 || problem.line > state.doc.lines;
  if (outside) {
    return [];
  }
  const line = state.doc.line(problem.line);
  return [{ from: line.from, to: line.to, severity: "error", message: problem.message }];
}
