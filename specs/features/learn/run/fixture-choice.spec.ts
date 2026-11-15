import { FAILED_EDGE, PASSED_CRYPT, specChallengeRun } from "@specs/helpers/game/lessons";
import { FinishedRun } from "@src/features/learn/run/finished-run";
import { FixtureChoice } from "@src/features/learn/run/fixture-choice";
import { describe, expect, it } from "vitest";

const run = specChallengeRun([PASSED_CRYPT, FAILED_EDGE]);
const other = specChallengeRun([PASSED_CRYPT, FAILED_EDGE]);
describe("FixtureChoice", () => {
  it("falls back to the first fixture to show when nothing was chosen", () => {
    expect(FixtureChoice.NONE.idFor(new FinishedRun(run))).toBe("edge");
  });
  it("keeps the fixture chosen for the run being shown", () => {
    expect(FixtureChoice.of(run, "crypt").idFor(new FinishedRun(run))).toBe("crypt");
  });
  it("forgets a choice made for an earlier run", () => {
    expect(FixtureChoice.of(other, "crypt").idFor(new FinishedRun(run))).toBe("edge");
  });
  it("has nothing to choose before any run", () => {
    expect(FixtureChoice.NONE.idFor(new FinishedRun(undefined))).toBeUndefined();
  });
});
