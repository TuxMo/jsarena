import type { LanguageId } from "../contracts/strategy";
import type { TextDigest } from "./digest";
import { SourceText } from "./source-text";

export class SourceHash {
  private static readonly SEPARATOR = "\u0000";

  readonly #text: string;

  constructor(text: string) {
    this.#text = text;
  }

  static async of(language: LanguageId, source: string, digest: TextDigest): Promise<SourceHash> {
    const preimage = `${language}${SourceHash.SEPARATOR}${new SourceText(source).normalized()}`;
    return new SourceHash(await digest.hex(preimage));
  }

  equals(other: SourceHash | undefined): boolean {
    return other !== undefined && this.#text === other.#text;
  }

  value(): string {
    return this.#text;
  }
}
