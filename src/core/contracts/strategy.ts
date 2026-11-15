export type LanguageId = string;

export class Language<Name extends string = string> {
  static readonly JAVASCRIPT = new Language("javascript");

  private constructor(readonly name: Name) {}

  equals(other: Language): boolean {
    return this.name === other.name;
  }
}

export type KnownLanguageName = typeof Language.JAVASCRIPT.name;

export type Strategy = {
  readonly language: LanguageId;
  readonly source: string;
};
