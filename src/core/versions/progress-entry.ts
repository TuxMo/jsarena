import { Stamp } from "./stamp";
export class ProgressSchema {
  static readonly CURRENT = new ProgressSchema(2);

  private constructor(private readonly number: number) {}

  version(): number {
    return this.number;
  }
}

export type ProgressRecord = {
  readonly key: string;
  readonly savedAt: number;
  readonly contentHash: string;
};

export class ProgressEntry {
  readonly #record: ProgressRecord;

  constructor(record: ProgressRecord) {
    this.#record = record;
  }

  merge(other: ProgressEntry): ProgressEntry {
    return this.#stamp().compareTo(other.#stamp()) <= 0 ? this : other;
  }

  #stamp(): Stamp {
    return new Stamp(this.#record.savedAt, this.#record.contentHash);
  }
}
