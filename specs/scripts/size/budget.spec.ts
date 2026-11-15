import { describe, expect, it } from "vitest";
import { Budget } from "../../../scripts/size/budget.ts";

describe("Budget.check", () => {
  it("is within budget below the limit", () => {
    const check = new Budget(100000).check(90000);
    expect([check.used, check.limit, check.isWithin(), check.percent()]).toEqual([
      90000,
      100000,
      true,
      90,
    ]);
  });
  it("is still within budget exactly at the limit", () => {
    expect(new Budget(100000).check(100000).isWithin()).toBe(true);
  });
  it("is over budget one byte past the limit", () => {
    const check = new Budget(100000).check(100001);
    expect([check.isWithin(), check.percent()]).toEqual([false, 100]);
  });
});
