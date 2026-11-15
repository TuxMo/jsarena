import { IntegerShape, NumberBounds } from "../../../../core/shape/numbers";

export class CountShape {
  private static readonly MAXIMUM = 1_000_000;
  private readonly shape: IntegerShape;

  constructor(minimum: number) {
    this.shape = new IntegerShape(NumberBounds.between(minimum, CountShape.MAXIMUM));
  }

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
