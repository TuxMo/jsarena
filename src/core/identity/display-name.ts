import { IdentityProblem } from "../problems/code";
import { IdentityRejected } from "./identity-rejected";
import { NameText } from "./name-text";
import { ReservedWords } from "./reserved-words";
export class DisplayNameLength {
  private static readonly UTF8_BYTES_PER_CHARACTER = 4;
  static readonly STANDARD = new DisplayNameLength(32);
  private constructor(private readonly longest: number) {}
  characters(): number {
    return this.longest;
  }
  bytes(): number {
    return this.longest * DisplayNameLength.UTF8_BYTES_PER_CHARACTER;
  }
}
export class DisplayName {
  private constructor(readonly text: string) {
    const name = new NameText(text);
    this.assertPresent(name);
    this.assertShort(name);
    this.assertPlain(name);
    this.assertUnreserved(name);
  }
  static of(text: string): DisplayName {
    return new DisplayName(text);
  }
  private assertPresent(name: NameText): void {
    if (name.length() === 0) {
      throw new IdentityRejected(IdentityProblem.NAME_EMPTY);
    }
  }
  private assertShort(name: NameText): void {
    if (name.length() > DisplayNameLength.STANDARD.characters()) {
      throw new IdentityRejected(IdentityProblem.NAME_TOO_LONG);
    }
  }
  private assertPlain(name: NameText): void {
    if (name.hasControlCharacter()) {
      throw new IdentityRejected(IdentityProblem.NAME_CONTROL);
    }
  }
  private assertUnreserved(name: NameText): void {
    if (ReservedWords.STANDARD.isReserved(name.normalized())) {
      throw new IdentityRejected(IdentityProblem.NAME_DISALLOWED);
    }
  }
}
