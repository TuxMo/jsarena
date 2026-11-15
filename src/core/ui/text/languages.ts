import type { DiagnosticKindName } from "../../contracts/decision";
import type { KnownLanguageName, LanguageId } from "../../contracts/strategy";
import type { Combatant } from "../../replay/record";
import type { DiagnosticCopy, LanguageCopy } from "../locale/copy";
import EN from "../locale/en.json";
import { Template } from "./template";

export interface LanguageOf {
  of(actorId: string): LanguageId | undefined;
}

export class CombatantLanguages implements LanguageOf {
  static readonly NONE = new CombatantLanguages([]);
  private readonly languages: ReadonlyMap<string, LanguageId | undefined>;

  constructor(combatants: readonly Combatant[]) {
    this.languages = new Map(
      combatants.map((combatant) => [combatant.actorId, combatant.language]),
    );
  }

  of(actorId: string): LanguageId | undefined {
    return this.languages.get(actorId);
  }
}

export class LanguageText {
  constructor(private readonly language: LanguageId | undefined) {}

  name(): string {
    return this.copy()?.name ?? `${this.language}`;
  }

  logLine(line: string): string {
    return new Template(this.copy()?.logLine ?? EN.log.console).fill({ line });
  }

  diagnostic(kind: DiagnosticKindName): Partial<DiagnosticCopy> | undefined {
    const copy = this.copy();
    return copy?.diagnostics[kind];
  }

  private copy(): LanguageCopy | undefined {
    const { language } = this;
    const known = language !== undefined && Object.hasOwn(EN.languageCopy, language);
    return known ? EN.languageCopy[language as KnownLanguageName] : undefined;
  }
}
