import { RatingChange } from "@src/features/ranked/rating-change";
import { describe, expect, it } from "vitest";

describe("RatingChange", () => {
  it("writes a gain with a plus sign", () => {
    expect(new RatingChange(16).text()).toBe("+16");
  });

  it("writes a loss with a minus sign", () => {
    expect(new RatingChange(-12).text()).toBe("-12");
  });

  it("writes no change as zero", () => {
    expect(new RatingChange(0).text()).toBe("0");
  });
});
