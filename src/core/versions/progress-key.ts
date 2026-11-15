import type { ParseResult } from "../shape/result";
import type { Shape } from "../shape/shape";
import { IdentifierShape, PatternShape } from "../shape/text";
import { InvalidKey } from "./invalid-key";

export type LessonVersion = { readonly id: string; readonly version: number };

export class ProgressKeyShape implements Shape<string> {
  private static readonly PREFIX = "progress:";
  private readonly pattern = new PatternShape(
    new RegExp(`^${ProgressKeyShape.PREFIX}${new IdentifierShape().source()}@[0-9]{1,9}$`),
  );

  parse(candidate: unknown): ParseResult<string> {
    return this.pattern.parse(candidate);
  }

  compose(reference: string): string {
    return ProgressKeyShape.PREFIX + reference;
  }

  referenceOf(key: string): string {
    return key.slice(ProgressKeyShape.PREFIX.length);
  }

  accepts(candidate: unknown): boolean {
    return this.parse(candidate).isAccepted();
  }
}

export class ProgressKey {
  readonly #text: string;

  private constructor(text: string) {
    this.#text = text;
  }

  static of(lesson: LessonVersion): ProgressKey {
    return new ProgressKey(new ProgressKeyShape().compose(`${lesson.id}@${lesson.version}`));
  }

  static forReference(reference: string): ProgressKey {
    return new ProgressKey(new ProgressKeyShape().compose(reference));
  }

  static parse(text: string): ProgressKey {
    if (!new ProgressKeyShape().accepts(text)) {
      throw new InvalidKey();
    }
    return new ProgressKey(text);
  }

  reference(): string {
    return new ProgressKeyShape().referenceOf(this.#text);
  }

  value(): string {
    return this.#text;
  }
}
