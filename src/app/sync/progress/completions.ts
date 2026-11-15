import { IdentifierShape, LanguageShape } from "../../../core/shape/text";
import { ProgressKey } from "../../../core/versions/progress-key";
import { LanguageSet } from "./language-set";

class Completion {
  constructor(
    private readonly lesson: string,
    private readonly language: string,
  ) {}

  hasKey(key: string): boolean {
    return this.key() === key;
  }

  key(): string {
    return ProgressKey.forReference(this.lesson).value();
  }

  languageName(): string {
    return this.language;
  }
}

export class Completions {
  private static readonly PATTERN = new RegExp(
    `^(${new IdentifierShape().source()}@[0-9]{1,9}):(${new LanguageShape().source()})$`,
  );
  readonly #completions: readonly Completion[];

  constructor(completed: Iterable<string>) {
    this.#completions = [...completed].flatMap((entry) => this.#parsed(entry));
  }

  lessonKeys(): readonly string[] {
    const lessons = new Set(this.#completions.map((completion) => completion.key()));
    return [...lessons].sort();
  }

  languagesFor(key: string): LanguageSet {
    const matching = this.#completions.filter((completion) => completion.hasKey(key));
    return new LanguageSet(matching.map((completion) => completion.languageName()));
  }

  #parsed(entry: string): readonly Completion[] {
    const [, lesson, language] = Completions.PATTERN.exec(entry) ?? [];
    return lesson === undefined || language === undefined ? [] : [new Completion(lesson, language)];
  }
}
