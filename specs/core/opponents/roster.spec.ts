import { javascript } from "@specs/helpers/platform/sandbox";
import { Opponents } from "@src/core/opponents/roster";
import { ChaserSource } from "@src/core/opponents/strategies";
import { describe, expect, it } from "vitest";

describe("opponent roster", () => {
  it("offers the chaser as the first opponent to face", () => {
    expect(Opponents.ROSTER.default()).toBe(Opponents.ROSTER.find("chaser"));
  });
  it("offers the patrol, the chaser, and the survivor in that order", () => {
    expect(Opponents.ROSTER.all().map((opponent) => opponent.id)).toEqual([
      "patrol",
      "chaser",
      "survivor",
    ]);
  });

  it("gives every opponent a distinct fixed appearance", () => {
    expect(new Set(Opponents.ROSTER.all().map((opponent) => opponent.appearance.seed)).size).toBe(
      3,
    );
  });

  it("finds an opponent with its JavaScript strategy", () => {
    expect(Opponents.ROSTER.find("chaser")?.strategy).toEqual(
      javascript(new ChaserSource().text()),
    );
  });

  it("gives every opponent a short name that fits above a duel cell", () => {
    expect(
      Opponents.ROSTER.all().map((opponent) => [
        opponent.shortName,
        opponent.shortName.length <= 9,
      ]),
    ).toEqual([
      ["Patrol", true],
      ["Chaser", true],
      ["Survivor", true],
    ]);
  });

  it("finds nothing for an unknown opponent", () => {
    expect(Opponents.ROSTER.find("dragon")).toBeUndefined();
  });
  it("picks the opponent with a chosen id", () => {
    expect(Opponents.ROSTER.picked("patrol").id).toBe("patrol");
  });
  it("picks the default opponent for an unknown id", () => {
    expect(Opponents.ROSTER.picked("dragon")).toBe(Opponents.ROSTER.default());
  });
});
