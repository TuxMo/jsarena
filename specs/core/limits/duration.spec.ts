import { Duration } from "@src/core/limits/duration";
import { describe, expect, it } from "vitest";

describe("Duration", () => {
  it("counts minutes, hours and days in milliseconds", () => {
    expect([
      Duration.minutes(1).milliseconds(),
      Duration.hours(1).milliseconds(),
      Duration.days(1).milliseconds(),
    ]).toEqual([60_000, 3_600_000, 86_400_000]);
  });
  it("converts to whole seconds and scales by a count", () => {
    expect([
      Duration.milliseconds(2_500).seconds(),
      Duration.minutes(1).times(5).seconds(),
    ]).toEqual([2.5, 300]);
  });
});
