import { javascript } from "@specs/helpers/platform/sandbox";
import { DEFAULT_OPPONENT, findOpponent, OPPONENTS } from "@src/core/opponents/roster";
import { CHASER_SOURCE } from "@src/core/opponents/strategies";
import { describe, expect, it } from "vitest";

describe("opponent roster", () => {
  it("offers the chaser as the first opponent to face", () => {
    expect(DEFAULT_OPPONENT).toBe(findOpponent("chaser"));
  });
  it("offers the patrol, the chaser, and the survivor in that order", () => {
    expect(OPPONENTS.map((opponent) => opponent.id)).toEqual(["patrol", "chaser", "survivor"]);
  });

  it("gives every opponent a distinct fixed appearance", () => {
    expect(new Set(OPPONENTS.map((opponent) => opponent.appearance.seed)).size).toBe(3);
  });

  it("finds an opponent with its JavaScript strategy", () => {
    expect(findOpponent("chaser")?.strategy).toEqual(javascript(CHASER_SOURCE));
  });

  it("gives every opponent a short name that fits above a duel cell", () => {
    expect(
      OPPONENTS.map((opponent) => [opponent.shortName, opponent.shortName.length <= 9]),
    ).toEqual([
      ["Patrol", true],
      ["Chaser", true],
      ["Survivor", true],
    ]);
  });

  it("finds nothing for an unknown opponent", () => {
    expect(findOpponent("dragon")).toBeUndefined();
  });
});
