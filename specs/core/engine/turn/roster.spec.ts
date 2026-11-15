import type { ArenaState } from "@src/core/contracts/state";
import { Roster } from "@src/core/engine/turn/roster";
import { describe, expect, it } from "vitest";

const state: ArenaState = {
  round: 1,
  board: { rows: ["..."] },
  order: ["hero", "ghost"],
  rules: { startingHealth: 10, attackDamage: 2, trapDamage: 1, roundCap: 10 },
  actors: [
    { id: "hero", team: "player", position: { x: 0, y: 0 }, health: 10, status: "active" },
    { id: "ghost", team: "rival", position: { x: 2, y: 0 }, health: 0, status: "defeated" },
  ],
};

const roster = new Roster(state.actors);
describe("Roster", () => {
  it("finds an actor by ID", () => {
    expect(roster.find("ghost")?.team).toBe("rival");
  });

  it("finds nothing for an unknown ID", () => {
    expect(roster.find("nobody")).toBeUndefined();
  });

  it("refuses to require an unknown actor", () => {
    expect(() => roster.require("nobody")).toThrow('Unknown actor "nobody"');
  });

  it("treats only active actors as active", () => {
    expect([roster.isActive("hero"), roster.isActive("ghost"), roster.isActive("nobody")]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("lists active actors", () => {
    expect(roster.active().map((actor) => actor.id)).toEqual(["hero"]);
  });

  it("ignores a defeated actor when looking for an occupant", () => {
    expect(roster.occupantAt({ x: 2, y: 0 })).toBeUndefined();
  });

  it("finds the active occupant of a cell", () => {
    expect(roster.occupantAt({ x: 0, y: 0 })?.id).toBe("hero");
  });
});
