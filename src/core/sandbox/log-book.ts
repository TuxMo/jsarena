import { byteLength, type ExecutionLimits, LOG_TRUNCATION_MARKER } from "./limits";

export class LogBook {
  readonly #limits: ExecutionLimits;
  readonly #entries: string[] = [];

  constructor(limits: ExecutionLimits) {
    this.#limits = limits;
  }

  record(line: string): void {
    if (this.#isTruncated()) {
      return;
    }
    this.#entries.push(this.#hasRoomFor(line) ? line : LOG_TRUNCATION_MARKER);
  }

  entries(): readonly string[] {
    return [...this.#entries];
  }

  #hasRoomFor(line: string): boolean {
    const usedBytes = this.#entries.reduce((total, entry) => total + byteLength(entry), 0);
    return (
      this.#entries.length < this.#limits.logEntries &&
      usedBytes + byteLength(line) <= this.#limits.logBytes
    );
  }

  #isTruncated(): boolean {
    return this.#entries.at(-1) === LOG_TRUNCATION_MARKER;
  }
}
