import { ApiFailure, FailureCodes } from "@src/app/api/failure";
import { Delivered, Refused } from "@src/app/api/outcome";
import { describe, expect, it } from "vitest";

describe("Outcome", () => {
  it("hands a delivered value to the delivered branch", () => {
    const outcome = new Delivered(4);
    expect([
      outcome.isDelivered(),
      outcome.value(),
      outcome.fold(
        (value) => value + 1,
        () => 0,
      ),
    ]).toEqual([true, 4, 5]);
  });
  it("hands a refused failure to the refused branch", () => {
    const outcome = new Refused(ApiFailure.of("handle.taken"));
    expect([
      outcome.isDelivered(),
      outcome.fold(
        () => "",
        (failure) => failure.code,
      ),
    ]).toEqual([false, "handle.taken"]);
  });
  it("has no failure when delivered and no value when refused", () => {
    expect(() => new Delivered(1).failure()).toThrow(RangeError);
    expect(() => new Refused(ApiFailure.of("x")).value()).toThrow(RangeError);
  });
});
describe("Outcome required and optional", () => {
  const refuse = { refuse: (failure: ApiFailure) => new RangeError(failure.code) };
  const skipped = FailureCodes.of("gone");
  it("hands back a delivered value either way", () => {
    expect([new Delivered(3).required(refuse), new Delivered(3).optional(skipped, refuse)]).toEqual(
      [3, 3],
    );
  });
  it("throws the refusal when a required outcome was refused", () => {
    expect(() => new Refused(ApiFailure.of("gone")).required(refuse)).toThrow("gone");
  });
  it("skips a refusal it was told to skip and throws any other", () => {
    expect(new Refused(ApiFailure.of("gone")).optional(skipped, refuse)).toBeUndefined();
    expect(() => new Refused(ApiFailure.of("other")).optional(skipped, refuse)).toThrow("other");
  });
});
