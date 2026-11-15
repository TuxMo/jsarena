import { NameText } from "./name-text";
export class ReservedWords {
  private static readonly SEPARATORS = /[^\p{L}\p{N}]+/u;
  static readonly STANDARD = new ReservedWords([
    "admin",
    "administrator",
    "moderator",
    "mod",
    "staff",
    "support",
    "system",
    "owner",
    "root",
    "official",
    "jsarena",
    "anonymous",
    "null",
    "undefined",
    "damn",
    "crap",
    "shit",
    "fuck",
    "bitch",
    "bastard",
  ]);
  private readonly words: readonly string[];
  constructor(words: readonly string[]) {
    this.words = words.map((word) => new NameText(word).normalized());
  }
  isReserved(normalized: string): boolean {
    const split = normalized.split(ReservedWords.SEPARATORS);
    const parts = split.filter(Boolean);
    return [...parts, parts.join("")].some((candidate) => this.words.includes(candidate));
  }
}
