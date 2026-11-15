import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { RejectedLines } from "@src/features/battle/duel/rejected-lines";
import { describe, expect, it } from "vitest";

const nameOf = (id: string) => id;

describe("RejectedLines", () => {
  it("lists nothing when no action was rejected", () => {
    expect(new RejectedLines(specDuelReplay([]), nameOf).counted()).toEqual([]);
  });

  it("counts an action rejected twice once, with its count", () => {
    const replay = specDuelReplay([blockedNorth(1), blockedNorth(2)]);
    const counted = new RejectedLines(replay, nameOf).counted();
    expect(counted.map(([, count]) => count)).toEqual([2]);
  });
});
