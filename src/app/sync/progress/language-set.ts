import { ProgressKey } from "../../../core/versions/progress-key";

export class LanguageSet {
  private static readonly SEPARATOR = ":";
  readonly #languages: ReadonlySet<string>;
  constructor(languages: Iterable<string>) {
    this.#languages = new Set(languages);
  }
  unite(other: LanguageSet): LanguageSet {
    return new LanguageSet([...this.#languages, ...other.#languages]);
  }
  holdsAll(wanted: LanguageSet): boolean {
    return [...wanted.#languages].every((language) => this.#languages.has(language));
  }
  sorted(): readonly string[] {
    return [...this.#languages].sort();
  }
  completionKeys(key: string): readonly string[] {
    const lesson = ProgressKey.parse(key).reference();
    return this.sorted().map((language) => lesson + LanguageSet.SEPARATOR + language);
  }
}
