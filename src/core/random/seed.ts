import { IntegerShape, NumberBounds } from "../shape/numbers";
import type { ParseResult } from "../shape/result";
import type { Shape } from "../shape/shape";

export class SeedShape implements Shape<number> {
  private static readonly MAXIMUM = 2 ** 32 - 1;
  private readonly shape = new IntegerShape(NumberBounds.between(0, SeedShape.MAXIMUM));

  parse(candidate: unknown): ParseResult<number> {
    return this.shape.parse(candidate);
  }
}
