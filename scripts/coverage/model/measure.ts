export class Measure {
  private static readonly FULL = 100;
  private static readonly PRECISION = 100;
  readonly covered: number;
  readonly total: number;
  constructor(covered: number, total: number) {
    this.covered = covered;
    this.total = total;
  }
  percent(): number {
    if (this.total === 0) {
      return Measure.FULL;
    }
    const exact = (this.covered / this.total) * Measure.FULL;
    return Math.round(exact * Measure.PRECISION) / Measure.PRECISION;
  }
  isFull(): boolean {
    return this.percent() >= Measure.FULL;
  }
  plus(other: Measure): Measure {
    return new Measure(this.covered + other.covered, this.total + other.total);
  }
}
