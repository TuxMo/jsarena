export class JsonRecord {
  private readonly value: unknown;
  private readonly label: string;
  constructor(value: unknown, label: string) {
    this.value = value;
    this.label = label;
  }
  exactly(keys: readonly string[]): JsonRecord {
    if (!this.holdsExactly(keys)) {
      throw new Error(`${this.label} must hold exactly ${keys.join(", ")}`);
    }
    return this;
  }
  private holdsExactly(keys: readonly string[]): boolean {
    const present = Object.keys(this.fields()).toSorted();
    const expected = keys.toSorted();
    return present.join() === expected.join();
  }
  text(key: string): string {
    const field = this.fields()[key];
    if (typeof field !== "string") {
      throw new Error(`${this.label}.${key} must be text`);
    }
    return field;
  }
  record(key: string): JsonRecord {
    const field = this.fields()[key];
    return new JsonRecord(this.objectOr(field, `${this.label}.${key}`), `${this.label}.${key}`);
  }
  private fields(): Record<string, unknown> {
    return this.objectOr(this.value, this.label);
  }
  private objectOr(candidate: unknown, label: string): Record<string, unknown> {
    const isObject =
      typeof candidate === "object" && candidate !== null && !Array.isArray(candidate);
    if (!isObject) {
      throw new Error(`${label} must be an object`);
    }
    return candidate as Record<string, unknown>;
  }
}
