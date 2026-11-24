import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { type Diagnostic, setDiagnostics } from "@codemirror/lint";
import {
  Compartment,
  EditorState,
  type Extension,
  type StateEffect,
  type Text,
} from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  keymap,
  lineNumbers,
  type ViewUpdate,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { Language, type LanguageId } from "../contracts/strategy";
import { ByteSize } from "../limits/byte-size";

export type EditorProblem = { readonly line: number; readonly message: string };

export type SourceEditorSettings = {
  readonly label: string;
  readonly language: LanguageId;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly maxBytes: number;
  readonly onLimit: () => void;
};

export class Grammar {
  constructor(
    private readonly language: LanguageId,
    private readonly load: () => Extension,
  ) {}

  supports(language: LanguageId): boolean {
    return this.language === language;
  }

  extension(): Extension {
    return this.load();
  }
}

export class EditorGrammars {
  static readonly ALL = new EditorGrammars([new Grammar(Language.JAVASCRIPT.name, javascript)]);

  private constructor(private readonly grammars: readonly Grammar[]) {}

  extensionFor(language: LanguageId): Extension {
    const grammar = this.grammars.find((candidate) => candidate.supports(language));
    return grammar?.extension() ?? [];
  }
}

export class EditorLabel {
  constructor(private readonly text: string) {}

  extension(): Extension {
    return EditorView.contentAttributes.of({ "aria-label": this.text });
  }
}

export class EditorSlots {
  private readonly label = new Compartment();
  private readonly grammar = new Compartment();

  labelled(text: string): Extension {
    return this.label.of(new EditorLabel(text).extension());
  }

  grammatical(language: LanguageId): Extension {
    return this.grammar.of(EditorGrammars.ALL.extensionFor(language));
  }

  relabel(text: string): StateEffect<unknown> {
    return this.label.reconfigure(new EditorLabel(text).extension());
  }

  regrammar(language: LanguageId): StateEffect<unknown> {
    return this.grammar.reconfigure(EditorGrammars.ALL.extensionFor(language));
  }
}

export class SourceLimit {
  constructor(
    private readonly maxBytes: number,
    private readonly onLimit: () => void,
  ) {}

  extension(): Extension {
    return EditorState.changeFilter.of((transaction) => this.admits(String(transaction.newDoc)));
  }

  private admits(text: string): boolean {
    if (ByteSize.ofText(text).bytes() <= this.maxBytes) {
      return true;
    }
    this.onLimit();
    return false;
  }
}

export class BaseExtensions {
  private static readonly KEYBOARD_REACHABLE = EditorView.contentAttributes.of({ tabindex: "0" });

  constructor(private readonly onChange: (value: string) => void) {}

  list(): Extension[] {
    return [
      BaseExtensions.KEYBOARD_REACHABLE,
      lineNumbers(),
      history(),
      bracketMatching(),
      highlightActiveLine(),
      ...new EditorTheme().extensions(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      EditorView.updateListener.of((update) => this.report(update)),
    ];
  }

  private report(update: ViewUpdate): void {
    const { doc } = update.state;
    if (update.docChanged) {
      this.onChange(doc.toString());
    }
  }
}

class EditorTheme {
  private readonly surface = EditorView.theme(
    {
      "&": { color: "var(--ink, #f8f4eb)", backgroundColor: "var(--code-surface, #120d1a)" },
      ".cm-content": { caretColor: "var(--ecto, #75f2ee)" },
      ".cm-cursor": { borderLeftColor: "var(--ecto, #75f2ee)" },
      ".cm-gutters": {
        color: "var(--code-gutter, #9187a3)",
        backgroundColor: "var(--code-surface, #120d1a)",
        border: "none",
      },
      ".cm-activeLine": { backgroundColor: "var(--code-line, #251b31)" },
      ".cm-activeLineGutter": { backgroundColor: "var(--code-line, #251b31)" },
      ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
        backgroundColor: "var(--code-selection, #31525f)",
      },
    },
    { dark: true },
  );
  private readonly syntax = syntaxHighlighting(
    HighlightStyle.define([
      { tag: [tags.keyword, tags.controlKeyword], color: "var(--code-keyword, #e6a8ff)" },
      { tag: [tags.string, tags.special(tags.string)], color: "var(--candle, #ffd166)" },
      {
        tag: [tags.comment, tags.lineComment],
        color: "var(--code-comment, #8fcb78)",
        fontStyle: "italic",
      },
      { tag: [tags.number, tags.bool, tags.null], color: "var(--code-number, #ff9b78)" },
      {
        tag: [tags.function(tags.variableName), tags.definition(tags.variableName)],
        color: "var(--ecto, #75f2ee)",
      },
      { tag: [tags.propertyName, tags.variableName], color: "var(--ink, #f8f4eb)" },
    ]),
  );
  extensions(): Extension[] {
    return [this.surface, this.syntax];
  }
}

export class EditorDiagnostics {
  constructor(private readonly doc: Text) {}

  forProblem(problem: EditorProblem | undefined): Diagnostic[] {
    return this.covers(problem) ? [this.diagnostic(problem)] : [];
  }

  private covers(problem: EditorProblem | undefined): problem is EditorProblem {
    return problem !== undefined && problem.line >= 1 && problem.line <= this.doc.lines;
  }

  private diagnostic(problem: EditorProblem): Diagnostic {
    const line = this.doc.line(problem.line);
    return { from: line.from, to: line.to, severity: "error", message: problem.message };
  }
}

export class SourceEditor {
  readonly #view: EditorView;
  readonly #slots = new EditorSlots();

  constructor(parent: HTMLElement, settings: SourceEditorSettings) {
    const extensions = [
      this.#slots.labelled(settings.label),
      this.#slots.grammatical(settings.language),
      new SourceLimit(settings.maxBytes, settings.onLimit).extension(),
      ...new BaseExtensions(settings.onChange).list(),
    ];
    const state = EditorState.create({ doc: settings.value, extensions });
    this.#view = new EditorView({ parent, state });
  }

  setLabel(label: string): void {
    this.#view.dispatch({ effects: this.#slots.relabel(label) });
  }

  setLanguage(language: LanguageId): void {
    this.#view.dispatch({ effects: this.#slots.regrammar(language) });
  }

  setValue(value: string): void {
    const { doc } = this.#view.state;
    if (doc.toString() !== value) {
      this.#view.dispatch({ changes: { from: 0, to: doc.length, insert: value } });
    }
  }

  setProblem(problem: EditorProblem | undefined): void {
    const { state } = this.#view;
    const diagnostics = new EditorDiagnostics(state.doc).forProblem(problem);
    this.#view.dispatch(setDiagnostics(state, diagnostics));
  }

  destroy(): void {
    this.#view.destroy();
  }
}
