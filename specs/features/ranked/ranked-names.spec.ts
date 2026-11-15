import { DuelSide } from "@src/core/opponents/duel";
import { RankedNames } from "@src/features/ranked/ranked-names";
import { describe, expect, it } from "vitest";

describe("RankedNames", () => {
  it("calls the viewing side you", () => {
    expect(new RankedNames(DuelSide.PLAYER.id).nameOf(DuelSide.PLAYER.id)).toBe("You");
  });

  it("calls the other side your opponent", () => {
    expect(new RankedNames(DuelSide.PLAYER.id).nameOf(DuelSide.RIVAL.id)).toBe("Your opponent");
  });
});
