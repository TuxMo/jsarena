import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { DuelSide } from "@src/core/opponents/duel";
import { type Opponent, Opponents } from "@src/core/opponents/roster";
import { DuelNames } from "@src/features/battle/duel/names";
import { describe, expect, it } from "vitest";

const chaser = Opponents.ROSTER.find("chaser") as Opponent;
const names = new DuelNames(chaser);

describe("DuelNames", () => {
  it("calls the player's side you", () => {
    expect(names.nameOf(DuelSide.PLAYER.id)).toBe("You");
  });

  it("calls the other side by the opponent's short name", () => {
    expect(names.nameOf(DuelSide.RIVAL.id)).toBe("Chaser");
  });

  it("labels both sides for the replay", () => {
    expect([...names.labels()]).toEqual([
      [DuelSide.PLAYER.id, "You"],
      [DuelSide.RIVAL.id, "Chaser"],
    ]);
  });

  it("words the outcome from the player's point of view", () => {
    const replay = specDuelReplay([blockedNorth(1)]);
    expect(names.outcomeText(replay)).toBe("Chaser wins as the last monster standing.");
  });

  it("gives the winner and the words for the replay player", () => {
    const replay = specDuelReplay([blockedNorth(1)]);
    expect(names.outcome(replay)).toEqual({
      winnerId: replay.verdict.winnerId,
      text: "Chaser wins as the last monster standing.",
    });
  });
});
