import type { LanguageId } from "../contracts/strategy";
import type { ParseResult } from "../shape/result";
import type { Shape } from "../shape/shape";
import { IdentifierShape, LanguageShape, PatternShape } from "../shape/text";
import { InvalidKey } from "./invalid-key";

export class DraftKind<Name extends string = string> {
  static readonly LEARN = new DraftKind("learn");
  static readonly BATTLE = new DraftKind("battle");
  private static readonly SEPARATOR = ":";

  private constructor(readonly name: Name) {}

  compose(...parts: readonly string[]): string {
    return [this.name, ...parts].join(DraftKind.SEPARATOR);
  }

  owns(text: string): boolean {
    return text.startsWith(this.compose(""));
  }
}

export class DraftKeyShape implements Shape<string> {
  private readonly pattern: PatternShape;

  constructor() {
    const identifier = new IdentifierShape().source();
    const learn = DraftKind.LEARN.compose(identifier, new LanguageShape().source());
    this.pattern = new PatternShape(
      new RegExp(`^(${learn}|${DraftKind.BATTLE.compose(identifier)})$`),
    );
  }

  parse(candidate: unknown): ParseResult<string> {
    return this.pattern.parse(candidate);
  }

  accepts(candidate: unknown): boolean {
    return this.parse(candidate).isAccepted();
  }
}

export class DraftKey {
  readonly #text: string;

  private constructor(text: string) {
    this.#text = text;
  }

  static learn(challengeId: string, language: LanguageId): DraftKey {
    return new DraftKey(DraftKind.LEARN.compose(challengeId, language));
  }

  static battle(draftId: string): DraftKey {
    return new DraftKey(DraftKind.BATTLE.compose(draftId));
  }

  static parse(text: string): DraftKey {
    if (!new DraftKeyShape().accepts(text)) {
      throw new InvalidKey();
    }
    return new DraftKey(text);
  }

  kind(): string {
    const learn = DraftKind.LEARN;
    return learn.owns(this.#text) ? learn.name : DraftKind.BATTLE.name;
  }

  value(): string {
    return this.#text;
  }
}
