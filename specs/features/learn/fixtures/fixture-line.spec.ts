import { FAILED_EDGE, PASSED_CRYPT, specFixtureResult } from "@specs/helpers/game/lessons";
import { FixtureLine } from "@src/features/learn/fixtures/fixture-line";
import { describe, expect, it } from "vitest";

describe("FixtureLine", () => {
  it("names the fixture and why it passed", () => {
    expect(new FixtureLine(specFixtureResult(PASSED_CRYPT)).text()).toBe(
      "The crypt: Reached the exit.",
    );
  });
  it("names the fixture and why it failed", () => {
    expect(new FixtureLine(specFixtureResult(FAILED_EDGE)).text()).toBe(
      "The edge of the map: Stepped on a trap.",
    );
  });
});
