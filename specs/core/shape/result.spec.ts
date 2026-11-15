import { Accepted, ParseResults, Rejected } from "@src/core/shape/result";
import { describe, expect, it } from "vitest";

describe("Accepted", () => {
  it("wraps an accepted value and maps it", () => {
    const result = new Accepted(7);
    expect([result.isAccepted(), result.value(), result.map((n) => n + 1).value()]).toEqual([
      true,
      7,
      8,
    ]);
  });
  it("has no problem code", () => {
    expect(() => new Accepted(7).code()).toThrow(RangeError);
  });
});
describe("Rejected", () => {
  it("carries a stable code for a rejected value", () => {
    expect([Rejected.INVALID.code().name, Rejected.TOO_LARGE.code().name]).toEqual([
      "shape.invalid",
      "payload.too-large",
    ]);
  });
  it("has no value and stays rejected when mapped", () => {
    expect(() => Rejected.INVALID.value()).toThrow(RangeError);
    expect(Rejected.INVALID.map(String).isAccepted()).toBe(false);
  });
});
describe("ParseResults", () => {
  it("collects accepted values in order", () => {
    expect(new ParseResults([new Accepted(1), new Accepted(2)]).collected().value()).toEqual([
      1, 2,
    ]);
  });
  it("answers the code of the first rejection", () => {
    const results = [new Accepted(1), Rejected.TOO_LARGE, Rejected.INVALID];
    expect(new ParseResults(results).collected().code().name).toBe("payload.too-large");
  });
});
