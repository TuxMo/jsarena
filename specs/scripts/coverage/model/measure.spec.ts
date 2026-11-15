import { describe, expect, it } from "vitest";
import { Measure } from "../../../../scripts/coverage/model/measure.ts";

describe("Measure", () => {
  it("rounds the percent to two decimals", () => {
    expect(new Measure(2, 3).percent()).toBe(66.67);
  });
  it("is fully covered when there is nothing to cover", () => {
    expect(new Measure(0, 0).isFull()).toBe(true);
  });
  it("is not fully covered below 100 percent", () => {
    expect(new Measure(3, 4).isFull()).toBe(false);
  });
  it("adds covered and total counts", () => {
    const sum = new Measure(1, 2).plus(new Measure(3, 4));
    expect([sum.covered, sum.total]).toEqual([4, 6]);
  });
});
