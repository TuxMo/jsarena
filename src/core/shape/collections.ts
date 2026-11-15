import { Accepted, type ParseResult, ParseResults, Rejected } from "./result";
import type { Shape } from "./shape";

type Literal = string | number | boolean;
type Candidates<Values extends readonly unknown[]> = {
  readonly [Index in keyof Values]: Shape<Values[Index]>;
};
export class ArrayShape<Item> implements Shape<readonly Item[]> {
  constructor(
    private readonly item: Shape<Item>,
    private readonly maxItems: number,
  ) {}
  parse(candidate: unknown): ParseResult<readonly Item[]> {
    return Array.isArray(candidate) ? this.parseItems(candidate) : Rejected.INVALID;
  }
  private parseItems(items: readonly unknown[]): ParseResult<readonly Item[]> {
    const results = items.map((entry) => this.item.parse(entry));
    return items.length > this.maxItems
      ? Rejected.TOO_LARGE
      : new ParseResults(results).collected();
  }
}
export class OneOfShape<Values extends readonly unknown[]> implements Shape<Values[number]> {
  private readonly shapes: readonly Shape<Values[number]>[];
  constructor(...shapes: Candidates<Values>) {
    this.shapes = shapes as readonly Shape<Values[number]>[];
  }
  parse(candidate: unknown): ParseResult<Values[number]> {
    const results = this.shapes.map((shape) => shape.parse(candidate));
    return results.find((result) => result.isAccepted()) ?? Rejected.INVALID;
  }
}
export class NullableShape<Value> implements Shape<Value | null> {
  constructor(private readonly inner: Shape<Value>) {}
  parse(candidate: unknown): ParseResult<Value | null> {
    return candidate === null ? new Accepted(null) : this.inner.parse(candidate);
  }
}
export class LiteralShape<Value extends Literal> implements Shape<Value> {
  private readonly allowed: readonly Value[];
  constructor(...allowed: readonly Value[]) {
    this.allowed = allowed;
  }
  parse(candidate: unknown): ParseResult<Value> {
    const listed = this.allowed.includes(candidate as Value);
    return listed ? new Accepted(candidate as Value) : Rejected.INVALID;
  }
}
