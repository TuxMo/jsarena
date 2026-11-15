import { specActor, specArena } from "@specs/helpers/game/arena";
import { Perspective } from "@src/core/engine/turn/view";
import { describe, expect, it } from "vitest";

const arena = {
  ...specArena(
    ["#..E", "..^."],
    [
      specActor("hero", { x: 1, y: 1 }, { team: "player" }),
      specActor("zombie", { x: 3, y: 1 }, { team: "monsters", health: 6 }),
      specActor("bat", { x: 1, y: 0 }, { team: "monsters" }),
      specActor("ally", { x: 0, y: 1 }, { team: "player" }),
      specActor("ghost", { x: 2, y: 0 }, { team: "monsters", status: "defeated", health: 0 }),
    ],
  ),
  round: 7,
};

describe("Perspective view", () => {
  const view = Perspective.of(arena, "hero").view();

  it("reports the turn and the actor's own position and health", () => {
    expect([view.turn, view.self]).toEqual([7, { id: "hero", x: 1, y: 1, health: 10 }]);
  });

  it("describes the map as named cells", () => {
    expect(view.map).toEqual({
      width: 4,
      height: 2,
      cells: [
        ["wall", "floor", "floor", "exit"],
        ["floor", "floor", "trap", "floor"],
      ],
    });
  });

  it("lists living enemies by ID with Manhattan distance, excluding teammates and the defeated", () => {
    expect(view.enemies).toEqual([
      { id: "bat", x: 1, y: 0, health: 10, distance: 1 },
      { id: "zombie", x: 3, y: 1, health: 6, distance: 2 },
    ]);
  });

  it("is detached from engine state", () => {
    const cells = view.map.cells[0] as string[];
    cells[0] = "floor";
    expect(Perspective.of(arena, "hero").view().map.cells[0]?.[0]).toBe("wall");
  });
});
