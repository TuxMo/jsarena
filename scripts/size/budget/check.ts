export class BudgetCheck {
  private static readonly WHOLE = 100;
  readonly used: number;
  readonly limit: number;
  constructor(used: number, limit: number) {
    this.used = used;
    this.limit = limit;
  }
  isWithin(): boolean {
    return this.used <= this.limit;
  }
  percent(): number {
    return Math.round((this.used / this.limit) * BudgetCheck.WHOLE);
  }
}
