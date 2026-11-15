import { Changes } from "@src/server/db/changes";
import { LostRace } from "@src/server/db/lost-race";
import { describe, expect, it } from "vitest";

describe("Changes", () => {
  it("is one only when exactly one row changed", () => {
    expect(new Changes(1).isOne()).toBe(true);
    expect(new Changes(0).isOne()).toBe(false);
    expect(new Changes(2).isOne()).toBe(false);
  });

  it("passes silently when the write won", () => {
    expect(() => new Changes(1).assertWon()).not.toThrow();
  });

  it("throws a lost race when no row changed", () => {
    expect(() => new Changes(0).assertWon()).toThrow(LostRace);
    expect(() => new Changes(0).assertWon()).toThrow("race.lost");
  });
});
