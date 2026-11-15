import { FAILED_EDGE, PASSED_CRYPT, specFixtureResult } from "@specs/helpers/game/lessons";
import { FixtureOutcome } from "@src/features/learn/fixtures/fixture-outcome";
import { describe, expect, it } from "vitest";

describe("FixtureOutcome", () => {
  it("makes the hero the winner of a passed fixture", () => {
    expect(new FixtureOutcome(specFixtureResult(PASSED_CRYPT)).value()).toEqual({
      winnerId: "hero",
      text: "The crypt: Reached the exit.",
    });
  });
  it("has no winner for a failed fixture", () => {
    expect(new FixtureOutcome(specFixtureResult(FAILED_EDGE)).value().winnerId).toBeUndefined();
  });
});
