import { IntegerShape, NumberBounds, NumberShape } from "@src/core/shape/numbers";
import { describe, expect, it } from "vitest";

describe("NumberShape", () => {
  const shape = new NumberShape(NumberBounds.between(1, 10));
  it.each([[1], [10], [5.5]])("accepts %j within the range", (value) => {
    expect(shape.parse(value).value()).toBe(value);
  });
  it.each([[0], [11], [Number.NaN], [Number.POSITIVE_INFINITY], ["5"], [null], [undefined]])(
    "rejects %j",
    (value) => {
      expect(shape.parse(value).code().name).toBe("shape.invalid");
    },
  );
});
describe("IntegerShape", () => {
  const shape = new IntegerShape(NumberBounds.between(1, 5));
  it("accepts an integer inside the range", () => {
    expect(shape.parse(5).value()).toBe(5);
  });
  it.each([1.5, 0, 6, "3", Number.NaN])("rejects %s", (candidate) => {
    expect(shape.parse(candidate).isAccepted()).toBe(false);
  });
});
describe("NumberBounds", () => {
  it.each([
    [NumberBounds.WHOLE, -1e15, true],
    [NumberBounds.WHOLE, 1e15 + 1, false],
    [NumberBounds.UNSIGNED_WHOLE, -1, false],
    [NumberBounds.POSITIVE_INTEGER, 0, false],
    [NumberBounds.NON_NEGATIVE_INTEGER, 0, true],
  ])("answers whether %# contains %j", (bounds, candidate, expected) => {
    expect(bounds.contains(candidate)).toBe(expected);
  });
});
