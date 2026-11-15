import { Accepted, type ParseResult, Rejected } from "./result";
import type { Shape } from "./shape";
export class NumberBounds {
  private static readonly WHOLE_LIMIT = 1_000_000_000_000_000;
  static readonly WHOLE = new NumberBounds(-NumberBounds.WHOLE_LIMIT, NumberBounds.WHOLE_LIMIT);
  static readonly UNSIGNED_WHOLE = new NumberBounds(0, NumberBounds.WHOLE_LIMIT);
  static readonly POSITIVE_INTEGER = new NumberBounds(1, Number.MAX_SAFE_INTEGER);
  static readonly NON_NEGATIVE_INTEGER = new NumberBounds(0, Number.MAX_SAFE_INTEGER);
  private constructor(
    private readonly minimum: number,
    private readonly maximum: number,
  ) {}
  static between(minimum: number, maximum: number): NumberBounds {
    return new NumberBounds(minimum, maximum);
  }
  contains(candidate: unknown): candidate is number {
    const number = candidate as number;
    return Number.isFinite(number) && number >= this.minimum && number <= this.maximum;
  }
}
export class NumberShape implements Shape<number> {
  constructor(private readonly bounds: NumberBounds) {}
  parse(candidate: unknown): ParseResult<number> {
    return this.bounds.contains(candidate) ? new Accepted(candidate) : Rejected.INVALID;
  }
}
export class IntegerShape implements Shape<number> {
  private readonly bounded: NumberShape;
  constructor(bounds: NumberBounds) {
    this.bounded = new NumberShape(bounds);
  }
  parse(candidate: unknown): ParseResult<number> {
    return Number.isInteger(candidate) ? this.bounded.parse(candidate) : Rejected.INVALID;
  }
}
