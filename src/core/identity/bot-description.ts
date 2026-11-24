import { IdentityProblem } from "../problems/code";
import { IdentityRejected } from "./identity-rejected";
import { NameText } from "./name-text";

export class BotDescriptionLength {
  private static readonly UTF8_BYTES_PER_CHARACTER = 4;
  static readonly STANDARD = new BotDescriptionLength(280);
  private constructor(private readonly maximum: number) {}
  characters(): number {
    return this.maximum;
  }
  bytes(): number {
    return this.maximum * BotDescriptionLength.UTF8_BYTES_PER_CHARACTER;
  }
}

export class BotDescription {
  private constructor(private readonly content: string) {
    const length = new NameText(content).length();
    if (length > BotDescriptionLength.STANDARD.characters()) {
      throw new IdentityRejected(IdentityProblem.DESCRIPTION_TOO_LONG);
    }
  }
  static of(text: string): BotDescription {
    return new BotDescription(text.trim());
  }
  value(): string {
    return this.content;
  }
}
