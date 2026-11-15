import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { DuelReport } from "@src/features/battle/duel/duel-report";
import { describe, expect, it } from "vitest";

describe("DuelReport", () => {
  it("counts the rounds played", () => {
    expect(new DuelReport(specDuelReplay([blockedNorth(1), blockedNorth(2)])).rounds()).toBe(2);
  });

  it("counts no rounds before a turn was played", () => {
    expect(new DuelReport(specDuelReplay([])).rounds()).toBe(0);
  });

  it("holds both monsters in the final state", () => {
    expect(new DuelReport(specDuelReplay([])).finalState().actors).toHaveLength(2);
  });
});
