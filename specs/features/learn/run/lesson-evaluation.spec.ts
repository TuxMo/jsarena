import { FixtureProgress, Tally } from "@src/features/learn/run/lesson-evaluation";
import { describe, expect, it, vi } from "vitest";

describe("FixtureProgress", () => {
  it("reports one more finished check each time a fixture completes", () => {
    const report = vi.fn();
    const reporter = new FixtureProgress(3, new Tally()).reporter(report);
    reporter();
    reporter();
    expect(report.mock.calls).toEqual([["Ran 1 of 3 checks…"], ["Ran 2 of 3 checks…"]]);
  });
});
