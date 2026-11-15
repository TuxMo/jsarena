import { EventLog } from "@src/core/limits/event-log";
import { RatePolicy } from "@src/server/rate/policy";
import { describe, expect, it } from "vitest";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const timesAt = (count: number, at: number) => Array.from({ length: count }, () => at);
const admit = (policy: RatePolicy, times: number[], now: number) => () =>
  policy.admit(new EventLog(times), now);
describe("RatePolicy.HANDLE", () => {
  const NOW = 10 * HOUR;
  it("allows five handle changes per sixty minutes", () => {
    expect(admit(RatePolicy.HANDLE, timesAt(4, NOW - 1), NOW)).not.toThrow();
    expect(admit(RatePolicy.HANDLE, timesAt(5, NOW - 1), NOW)).toThrow();
    expect(admit(RatePolicy.HANDLE, timesAt(5, NOW - HOUR), NOW)).not.toThrow();
  });
});
describe("RatePolicy.PUBLISH", () => {
  const NOW = 10 * HOUR;
  it("allows ten publishes per sixty minutes", () => {
    expect(admit(RatePolicy.PUBLISH, timesAt(9, NOW - 1), NOW)).not.toThrow();
    expect(admit(RatePolicy.PUBLISH, timesAt(10, NOW - 1), NOW)).toThrow();
    expect(admit(RatePolicy.PUBLISH, timesAt(10, NOW - HOUR), NOW)).not.toThrow();
  });
});
describe("RatePolicy.REPORT", () => {
  const NOW = 10 * DAY;
  it("allows five reports per twenty-four hours", () => {
    expect(admit(RatePolicy.REPORT, timesAt(4, NOW - 1), NOW)).not.toThrow();
    expect(admit(RatePolicy.REPORT, timesAt(5, NOW - 1), NOW)).toThrow();
    expect(admit(RatePolicy.REPORT, timesAt(5, NOW - DAY), NOW)).not.toThrow();
  });
});
describe("RatePolicy.CHALLENGE", () => {
  const NOW = 10 * MINUTE;
  it("allows ten challenges per sixty seconds", () => {
    expect(admit(RatePolicy.CHALLENGE, timesAt(9, NOW - 1), NOW)).not.toThrow();
    expect(admit(RatePolicy.CHALLENGE, timesAt(10, NOW - 1), NOW)).toThrow();
    expect(admit(RatePolicy.CHALLENGE, timesAt(10, NOW - MINUTE), NOW)).not.toThrow();
  });
});
describe("RatePolicy buckets", () => {
  it("names each bucket for its policy and opens the window one duration back", () => {
    expect([
      RatePolicy.HANDLE.bucket(),
      RatePolicy.PUBLISH.bucket(),
      RatePolicy.REPORT.bucket(),
      RatePolicy.CHALLENGE.bucket(),
      RatePolicy.PUBLISH.opensAt(2 * HOUR),
    ]).toEqual(["handle", "publish", "report", "challenge", HOUR]);
  });
});
