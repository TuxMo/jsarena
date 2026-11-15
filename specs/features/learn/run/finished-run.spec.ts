import {
  FAILED_EDGE,
  PASSED_CRYPT,
  specChallengeRun,
  specFixtureResult,
} from "@specs/helpers/game/lessons";
import { FinishedRun } from "@src/features/learn/run/finished-run";
import { describe, expect, it } from "vitest";

const mixed = specChallengeRun([PASSED_CRYPT, FAILED_EDGE]);
const allPassed = specChallengeRun([PASSED_CRYPT]);
describe("FinishedRun", () => {
  it("has not finished when there is no run", () => {
    expect([new FinishedRun(undefined).exists(), new FinishedRun(mixed).exists()]).toEqual([
      false,
      true,
    ]);
  });
  it("passes only when every fixture passed", () => {
    expect([new FinishedRun(allPassed).passed(), new FinishedRun(mixed).passed()]).toEqual([
      true,
      false,
    ]);
  });
  it("keeps the running status until there is a run to summarise", () => {
    expect(new FinishedRun(undefined).statusOr("Running")).toBe("Running");
  });
  it("summarises how many checks passed", () => {
    expect(new FinishedRun(mixed).statusOr("Running")).toBe("Passed 1 of 2 checks.");
  });
  it("shows the first failing fixture first", () => {
    expect(new FinishedRun(mixed).firstFixtureId()).toBe("edge");
  });
  it("shows the first fixture first when all of them passed", () => {
    expect(new FinishedRun(allPassed).firstFixtureId()).toBe("crypt");
  });
  it("has no fixture to show without a run", () => {
    expect(new FinishedRun(undefined).firstFixtureId()).toBeUndefined();
  });
  it("finds a fixture result by its id", () => {
    expect(new FinishedRun(mixed).result("crypt")).toEqual(specFixtureResult(PASSED_CRYPT));
  });
  it("finds nothing for an unknown or missing id", () => {
    const finished = new FinishedRun(mixed);
    expect([finished.result("nope"), finished.result(undefined)]).toEqual([undefined, undefined]);
  });
  it("recognises the run it wraps", () => {
    expect([new FinishedRun(mixed).wraps(mixed), new FinishedRun(mixed).wraps(allPassed)]).toEqual([
      true,
      false,
    ]);
  });
});
