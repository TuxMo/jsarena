export class UniqueConstraint {
  private static readonly VIOLATION_PREFIX = "UNIQUE constraint failed: ";
  constructor(
    private readonly table: string,
    private readonly column = "",
  ) {}
  isRaisedBy(failure: unknown): boolean {
    const violation = `${UniqueConstraint.VIOLATION_PREFIX}${this.table}.${this.column}`;
    return this.messages(failure).includes(violation);
  }
  private messages(failure: unknown): string {
    return failure instanceof Error ? `${failure.message} ${this.messages(failure.cause)}` : "";
  }
}
