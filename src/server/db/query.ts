export class Query {
  private constructor(
    private readonly text: string,
    private readonly bound: readonly unknown[],
  ) {}

  static of(text: string, ...bound: readonly unknown[]): Query {
    return new Query(text, bound);
  }

  sql(): string {
    return this.text;
  }

  values(): readonly unknown[] {
    return this.bound;
  }
}
