import type { ArenaState } from "@src/core/contracts/state";
import {
  activeActors,
  activeOccupant,
  findActor,
  isActive,
  requireActor,
} from "@src/core/engine/turn/roster";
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

describe("roster", () => {
  it("finds an actor by ID", () => {
    expect(findActor(state, "ghost")?.team).toBe("rival");
  });

  it("finds nothing for an unknown ID", () => {
    expect(findActor(state, "nobody")).toBeUndefined();
  });

  it("refuses to require an unknown actor", () => {
    expect(() => requireActor(state, "nobody")).toThrow('Unknown actor "nobody"');
  });

  it("treats only active actors as active", () => {
    expect([isActive(state.actors[0]), isActive(state.actors[1]), isActive(undefined)]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("lists active actors", () => {
    expect(activeActors(state).map((actor) => actor.id)).toEqual(["hero"]);
  });

  it("ignores a defeated actor when looking for an occupant", () => {
    expect(activeOccupant(state, { x: 2, y: 0 })).toBeUndefined();
  });

  it("finds the active occupant of a cell", () => {
    expect(activeOccupant(state, { x: 0, y: 0 })?.id).toBe("hero");
  });
});
