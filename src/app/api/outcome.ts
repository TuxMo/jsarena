import type { ApiFailure, FailureCodes } from "./failure";

export interface Refusal {
  refuse(failure: ApiFailure): Error;
}
export abstract class Outcome<Value> {
  abstract required(refusal: Refusal): Value;
  abstract optional(skipped: FailureCodes, refusal: Refusal): Value | undefined;
  abstract isDelivered(): boolean;
  abstract value(): Value;
  abstract failure(): ApiFailure;
  abstract fold<Result>(
    delivered: (value: Value) => Result,
    refused: (failure: ApiFailure) => Result,
  ): Result;
}
export class Delivered<Value> extends Outcome<Value> {
  constructor(private readonly delivered: Value) {
    super();
  }
  isDelivered(): boolean {
    return true;
  }
  value(): Value {
    return this.delivered;
  }
  required(refusal: Refusal): Value {
    void refusal;
    return this.delivered;
  }

  optional(skipped: FailureCodes, refusal: Refusal): Value {
    void skipped;
    return this.required(refusal);
  }

  failure(): ApiFailure {
    throw new RangeError("A delivered outcome has no failure");
  }
  fold<Result>(
    delivered: (value: Value) => Result,
    refused: (failure: ApiFailure) => Result,
  ): Result {
    void refused;
    return delivered(this.delivered);
  }
}
export class Refused extends Outcome<never> {
  constructor(private readonly refused: ApiFailure) {
    super();
  }
  isDelivered(): boolean {
    return false;
  }
  value(): never {
    throw new RangeError("A refused outcome has no value");
  }
  required(refusal: Refusal): never {
    throw refusal.refuse(this.refused);
  }

  optional(skipped: FailureCodes, refusal: Refusal): undefined {
    return skipped.contains(this.refused) ? undefined : this.required(refusal);
  }

  failure(): ApiFailure {
    return this.refused;
  }
  fold<Result>(
    delivered: (value: never) => Result,
    refused: (failure: ApiFailure) => Result,
  ): Result {
    void delivered;
    return refused(this.refused);
  }
}
