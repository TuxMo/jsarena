import { describe, expect, it } from "vitest";
import { Bound } from "../../../../../scripts/standards/rules/limit/bound.ts";

describe("Bound", () => {
  it("allows an amount up to its maximum and no more", () => {
    const bound = new Bound("size", 3);
    expect([bound.allows(3), bound.allows(4)]).toEqual([true, false]);
  });
  it("words a finding with the amount, the unit, and the maximum", () => {
    expect(new Bound("size", 3).finding(4, "items")).toEqual({
      rule: "size",
      message: "4 items; the limit is 3",
    });
  });
});
