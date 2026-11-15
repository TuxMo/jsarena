import { type Diagnostic, DiagnosticKind, type ResultProblemName } from "../../contracts/decision";
import type { LanguageId } from "../../contracts/strategy";
import { ExecutionLimits } from "../../sandbox/limits";
import type { DiagnosticCopy } from "../locale/copy";
import EN from "../locale/en.json";
import { LanguageText } from "./languages";
import { Template } from "./template";

export type DiagnosticText = {
  readonly title: string;
  readonly explanation: string;
  readonly recovery: string;
  readonly location?: string;
};

export class DiagnosticDescriber {
  private readonly language: LanguageText;

  constructor(language?: LanguageId) {
    this.language = new LanguageText(language);
  }

  describe(diagnostic: Diagnostic): DiagnosticText {
    const copy = this.copy(diagnostic);
    const explanation = new Template(copy.explanation).fill({
      sourceKibibytes: this.sourceKibibytes(),
    });
    const recovery = this.recovery(diagnostic, copy);
    return { title: copy.title, explanation, recovery, ...this.location(diagnostic) };
  }

  private copy({ kind }: Diagnostic): DiagnosticCopy {
    return { ...EN.diagnostics[kind], ...this.language.diagnostic(kind) };
  }

  private recovery({ kind, detail }: Diagnostic, copy: DiagnosticCopy): string {
    const specific = kind === DiagnosticKind.INVALID_RESULT.name;
    return specific ? this.problemText(detail, copy.recovery) : copy.recovery;
  }

  private problemText(detail: string, fallback: string): string {
    const known = Object.hasOwn(EN.resultProblems, detail);
    return known ? EN.resultProblems[detail as ResultProblemName] : fallback;
  }

  private location({ line }: Diagnostic): { readonly location?: string } {
    return line === undefined ? {} : { location: new Template(EN.location).fill({ line }) };
  }

  private sourceKibibytes(): number {
    const size = ExecutionLimits.DEFAULT.sourceSize();
    return size.inKibibytes();
  }
}

export class PlayerMessage {
  constructor(
    private readonly diagnostic: Diagnostic,
    private readonly described: DiagnosticText,
  ) {}

  isShown(): boolean {
    const { kind } = this.diagnostic;
    return kind === DiagnosticKind.SYNTAX_ERROR.name || kind === DiagnosticKind.RUNTIME_ERROR.name;
  }

  text(): string {
    const { location } = this.described;
    const { detail } = this.diagnostic;
    return location === undefined
      ? detail
      : new Template(EN.locatedDetail).fill({ location, detail });
  }
}
