export class Descending<Value extends number | string> {
  constructor(private readonly value: Value) {}

  against(other: Value): number {
    if (this.value === other) {
      return 0;
    }
    return this.value > other ? -1 : 1;
  }
}

export class Stamp {
  readonly #savedAt: number;
  readonly #contentHash: string;

  constructor(savedAt: number, contentHash: string) {
    this.#savedAt = savedAt;
    this.#contentHash = contentHash;
  }

  compareTo(other: Stamp): number {
    return (
      new Descending(this.#savedAt).against(other.#savedAt) ||
      new Descending(this.#contentHash).against(other.#contentHash)
    );
  }

  equals(other: Stamp): boolean {
    return this.compareTo(other) === 0;
  }
}
