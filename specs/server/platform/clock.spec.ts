import { SystemClock } from "@src/server/platform/clock";
import { describe, expect, it } from "vitest";

describe("SystemClock", () => {
  it("reports the current time in epoch milliseconds", () => {
    const before = Date.now();
    const reported = new SystemClock().now();
    expect(reported).toBeGreaterThanOrEqual(before);
    expect(reported).toBeLessThanOrEqual(Date.now());
  });
});
