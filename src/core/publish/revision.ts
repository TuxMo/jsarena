import { IntegerShape, NumberBounds } from "../shape/numbers";
import type { ParseResult } from "../shape/result";
import type { Shape } from "../shape/shape";
export class RevisionShape implements Shape<number> {
  private static readonly MAXIMUM = 1_000_000;
  private readonly shape = new IntegerShape(NumberBounds.between(1, RevisionShape.MAXIMUM));
  parse(candidate: unknown): ParseResult<number> {
    return this.shape.parse(candidate);
  }
  accepts(candidate: unknown): boolean {
    return this.parse(candidate).isAccepted();
  }
}
export class Revision {
  private static readonly NONE = 0;
  private static readonly FIRST = 1;
  private static readonly SHAPE = new RevisionShape();
  private static readonly INVALID_MESSAGE = "Revision number is not valid.";
  readonly #number: number;
  private constructor(number: number) {
    this.#number = number;
  }
  static none(): Revision {
    return new Revision(Revision.NONE);
  }
  static first(): Revision {
    return new Revision(Revision.FIRST);
  }
  static of(number: number): Revision {
    if (!Revision.SHAPE.accepts(number)) {
      throw new RangeError(Revision.INVALID_MESSAGE);
    }
    return new Revision(number);
  }
  next(): Revision {
    return Revision.of(this.#number + 1);
  }
  equals(other: Revision): boolean {
    return this.#number === other.#number;
  }
  value(): number {
    return this.#number;
  }
}
