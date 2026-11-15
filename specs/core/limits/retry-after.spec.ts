import { RetryAfter } from "@src/core/limits/retry-after";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const WINDOW_MILLISECONDS = 60_000;

describe("RetryAfter.fromWait", () => {
  it("rounds a partial second up", () => {
    expect(RetryAfter.fromWait(1_001, WINDOW_MILLISECONDS).seconds()).toBe(2);
  });

  it("keeps a whole number of seconds", () => {
    expect(RetryAfter.fromWait(3_000, WINDOW_MILLISECONDS).seconds()).toBe(3);
  });

  it("never answers less than one second", () => {
    expect(RetryAfter.fromWait(0, WINDOW_MILLISECONDS).seconds()).toBe(1);
    expect(RetryAfter.fromWait(-500, WINDOW_MILLISECONDS).seconds()).toBe(1);
  });

  it("never answers more than the window in seconds", () => {
    expect(RetryAfter.fromWait(90_000, WINDOW_MILLISECONDS).seconds()).toBe(60);
    expect(RetryAfter.fromWait(1_000, 1_500).seconds()).toBe(1);
    expect(RetryAfter.fromWait(2_000, 1_500).seconds()).toBe(2);
  });

  it("stays between one second and the window for any wait", () => {
    fc.assert(
      fc.property(fc.integer({ min: -1_000_000, max: 1_000_000 }), (wait) => {
        const seconds = RetryAfter.fromWait(wait, WINDOW_MILLISECONDS).seconds();
        expect(seconds).toBeGreaterThanOrEqual(1);
        expect(seconds).toBeLessThanOrEqual(60);
      }),
    );
  });
});
