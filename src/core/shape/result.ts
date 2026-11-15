import { type ProblemCode, ShapeProblem } from "../problems/code";
export abstract class ParseResult<Value> {
  abstract isAccepted(): boolean;
  abstract value(): Value;
  abstract code(): ProblemCode;
  abstract map<Next>(transform: (value: Value) => Next): ParseResult<Next>;
}
export class Accepted<Value> extends ParseResult<Value> {
  constructor(private readonly accepted: Value) {
    super();
  }
  isAccepted(): boolean {
    return true;
  }
  value(): Value {
    return this.accepted;
  }
  code(): ProblemCode {
    throw new RangeError("An accepted result has no problem code");
  }
  map<Next>(transform: (value: Value) => Next): ParseResult<Next> {
    return new Accepted(transform(this.accepted));
  }
}
export class Rejected extends ParseResult<never> {
  static readonly INVALID = new Rejected(ShapeProblem.INVALID);
  static readonly TOO_LARGE = new Rejected(ShapeProblem.TOO_LARGE);
  constructor(private readonly problem: ProblemCode) {
    super();
  }
  isAccepted(): boolean {
    return false;
  }
  value(): never {
    throw new RangeError("A rejected result has no value");
  }
  code(): ProblemCode {
    return this.problem;
  }
  map<Next>(transform: (value: never) => Next): ParseResult<Next> {
    void transform;
    return this;
  }
}
export class ParseResults<Value> {
  constructor(private readonly results: readonly ParseResult<Value>[]) {}
  collected(): ParseResult<readonly Value[]> {
    const rejected = this.results.find((result) => !result.isAccepted());
    return rejected === undefined ? this.accepted() : new Rejected(rejected.code());
  }
  private accepted(): ParseResult<readonly Value[]> {
    return new Accepted(this.results.map((result) => result.value()));
  }
}
