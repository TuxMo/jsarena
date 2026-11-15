import { ChallengeVerdictText, DuelVerdictText } from "@src/core/ui/text/verdicts";
import { describe, expect, it } from "vitest";

const names = new Map([
  ["hero", "You"],
  ["ghost", "Hungry Chaser"],
]);
const nameOf = (id: string) => names.get(id) ?? id;

describe("ChallengeVerdictText", () => {
  it("explains a lesson failure", () => {
    expect(new ChallengeVerdictText({ passed: false, reason: "stepped-on-trap" }).text()).toBe(
      "Stepped on a trap.",
    );
  });
});

describe("DuelVerdictText", () => {
  it("names the opponent when it is the last monster standing", () => {
    expect(
      new DuelVerdictText({ winnerId: "ghost", reason: "last-standing" }, nameOf).forSide("hero"),
    ).toBe("Hungry Chaser wins as the last monster standing.");
  });

  it("speaks to the player when the player wins", () => {
    expect(
      new DuelVerdictText({ winnerId: "hero", reason: "last-standing" }, nameOf).forSide("hero"),
    ).toBe("You win as the last monster standing.");
  });

  it("names a win on health at the round limit", () => {
    expect(
      new DuelVerdictText({ winnerId: "ghost", reason: "higher-health" }, nameOf).forSide("hero"),
    ).toBe("Hungry Chaser wins on remaining health at the round limit.");
  });

  it("describes a draw on equal health", () => {
    expect(
      new DuelVerdictText({ winnerId: undefined, reason: "equal-health" }, nameOf).forSide("hero"),
    ).toBe("Draw: equal health at the round limit.");
  });

  it("describes a draw with no survivors", () => {
    expect(
      new DuelVerdictText({ winnerId: undefined, reason: "no-survivors" }, nameOf).forSide("hero"),
    ).toBe("Draw: neither monster is still standing.");
  });
});
