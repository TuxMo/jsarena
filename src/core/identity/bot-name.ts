class BotNameWords {
  private constructor(
    private readonly adjectives: readonly string[],
    private readonly nouns: readonly string[],
  ) {}

  static standard(): BotNameWords {
    return new BotNameWords(
      ["Patient", "Clever", "Mossy", "Wandering"],
      ["Warden", "Specter", "Lantern", "Phantom"],
    );
  }

  adjective(value: number): string {
    return this.adjectives[(value >>> 16) % this.adjectives.length] as string;
  }

  noun(value: number): string {
    return this.nouns[(value >>> 8) % this.nouns.length] as string;
  }
}

class BotNameSuffix {
  constructor(private readonly value: number) {}

  text(): string {
    const hexadecimal = (this.value & 0xffff).toString(16);
    const upper = hexadecimal.toUpperCase();
    return upper.padStart(4, "0");
  }
}

export class BotNameGenerator {
  constructor(
    private readonly entropy: () => number,
    private readonly words = BotNameWords.standard(),
  ) {}

  next(): string {
    const value = this.entropy() >>> 0;
    const suffix = new BotNameSuffix(value).text();
    return `${this.words.adjective(value)} ${this.words.noun(value)} ${suffix}`;
  }
}
