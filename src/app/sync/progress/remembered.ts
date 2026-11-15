import { LanguageSet } from "./language-set";

class Stamp {
  constructor(
    private readonly name: string,
    private readonly time: number,
  ) {}

  key(): string {
    return this.name;
  }

  savedAt(): number {
    return this.time;
  }
}

export class Remembered {
  readonly #stamp: Stamp;
  readonly #languages: LanguageSet;

  constructor(key: string, languages: LanguageSet, savedAt: number) {
    this.#stamp = new Stamp(key, savedAt);
    this.#languages = languages;
  }

  static absent(): Remembered {
    return new Remembered("", new LanguageSet([]), 0);
  }

  key(): string {
    return this.#stamp.key();
  }

  savedAt(): number {
    return this.#stamp.savedAt();
  }

  languages(): LanguageSet {
    return this.#languages;
  }

  holdsAll(wanted: LanguageSet): boolean {
    return this.#languages.holdsAll(wanted);
  }
}
