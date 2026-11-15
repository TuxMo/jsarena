import { Expression, Expressions } from "@src/core/appearance/expression";
import { describe, expect, it } from "vitest";

describe("Expression", () => {
  it("equals itself and no other expression", () => {
    expect([
      Expression.NEUTRAL.equals(Expression.NEUTRAL),
      Expression.NEUTRAL.equals(Expression.JOYFUL),
    ]).toEqual([true, false]);
  });
});
describe("Expressions", () => {
  it("lists the five expression names in drawing order", () => {
    expect(Expressions.ALL.names()).toEqual([
      "neutral",
      "focused",
      "confused",
      "stunned",
      "joyful",
    ]);
  });
  it("answers the expression name a candidate text matches", () => {
    expect(Expressions.ALL.named("joyful")).toBe("joyful");
  });
  it("refuses a candidate text no expression carries", () => {
    expect(() => Expressions.ALL.named("sleepy")).toThrow(RangeError);
  });
});
