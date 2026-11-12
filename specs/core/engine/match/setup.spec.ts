import { SPEC_RULES } from "@specs/helpers/game/arena";
import { createArena } from "@src/core/engine/match/setup";
import { describe, expect, it } from "vitest";

const placements = [
  { id: "zombie", team: "rival", position: { x: 3, y: 0 } },
  { id: "hero", team: "player", position: { x: 0, y: 0 }, health: 4 },
];

function arenaFor(seed: number) {
  return createArena({ board: { rows: ["...."] }, placements, rules: SPEC_RULES, seed });
}

describe("createArena", () => {
  it("starts before the first round", () => {
    expect(arenaFor(1).round).toBe(0);
  });

  it("places actors active, using starting health unless a placement overrides it", () => {
    expect(arenaFor(1).actors).toEqual([
      { id: "zombie", team: "rival", position: { x: 3, y: 0 }, health: 10, status: "active" },
      { id: "hero", team: "player", position: { x: 0, y: 0 }, health: 4, status: "active" },
    ]);
  });

  it("derives the same turn order from the same seed regardless of placement order", () => {
    const reversed = createArena({
      board: { rows: ["...."] },
      placements: [...placements].reverse(),
      rules: SPEC_RULES,
      seed: 9,
    });
    expect(reversed.order).toEqual(arenaFor(9).order);
  });

  it("varies the turn order across seeds", () => {
    const orders = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => arenaFor(seed).order.join()));
    expect(orders.size).toBe(2);
  });
  it.each([
    [
      "two actors with one ID",
      [
        { id: "a", team: "x", position: { x: 0, y: 0 } },
        { id: "a", team: "y", position: { x: 1, y: 0 } },
      ],
    ],
    ["an actor off the board", [{ id: "a", team: "x", position: { x: 9, y: 0 } }]],
    ["an actor inside a wall", [{ id: "a", team: "x", position: { x: 1, y: 0 } }]],
    [
      "two actors on one cell",
      [
        { id: "a", team: "x", position: { x: 0, y: 0 } },
        { id: "b", team: "y", position: { x: 0, y: 0 } },
      ],
    ],
  ])("refuses %s", (_name, invalid) => {
    void _name;
    expect(() =>
      createArena({ board: { rows: [".#.."] }, placements: invalid, rules: SPEC_RULES, seed: 1 }),
    ).toThrow(RangeError);
  });

  it("refuses a board whose rows differ in width", () => {
    const one = [{ id: "a", team: "x", position: { x: 0, y: 0 } }];
    expect(() =>
      createArena({ board: { rows: ["....", ".."] }, placements: one, rules: SPEC_RULES, seed: 1 }),
    ).toThrow(RangeError);
  });

  it("refuses an actor that would start with no health", () => {
    const fallen = [{ id: "a", team: "x", position: { x: 0, y: 0 }, health: 0 }];
    expect(() =>
      createArena({ board: { rows: ["...."] }, placements: fallen, rules: SPEC_RULES, seed: 1 }),
    ).toThrow(RangeError);
  });
});
