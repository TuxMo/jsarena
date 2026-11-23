import { SPEC_RULES } from "@specs/helpers/game/arena";
import { AppearanceGenerator } from "@src/core/appearance/generator";
import { ArenaRules, ArenaSetup } from "@src/core/engine/match/setup";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const placements = [
  { id: "zombie", team: "rival", position: { x: 3, y: 0 } },
  { id: "hero", team: "player", position: { x: 0, y: 0 }, health: 4 },
];

function arenaFor(seed: number) {
  return new ArenaSetup({
    board: { rows: ["...."] },
    placements,
    rules: SPEC_RULES,
    seed,
  }).create();
}

describe("ArenaSetup create", () => {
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
    const reversed = new ArenaSetup({
      board: { rows: ["...."] },
      placements: [...placements].reverse(),
      rules: SPEC_RULES,
      seed: 9,
    }).create();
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
      new ArenaSetup({
        board: { rows: [".#.."] },
        placements: invalid,
        rules: SPEC_RULES,
        seed: 1,
      }).create(),
    ).toThrow(RangeError);
  });

  it("refuses a board whose rows differ in width", () => {
    const one = [{ id: "a", team: "x", position: { x: 0, y: 0 } }];
    expect(() =>
      new ArenaSetup({
        board: { rows: ["....", ".."] },
        placements: one,
        rules: SPEC_RULES,
        seed: 1,
      }).create(),
    ).toThrow(RangeError);
  });

  it("refuses an actor that would start with no health", () => {
    const fallen = [{ id: "a", team: "x", position: { x: 0, y: 0 }, health: 0 }];
    expect(() =>
      new ArenaSetup({
        board: { rows: ["...."] },
        placements: fallen,
        rules: SPEC_RULES,
        seed: 1,
      }).create(),
    ).toThrow(RangeError);
  });
});
describe("ArenaRules", () => {
  it("plays a hundred rounds with ten health, two attack damage, and one trap damage by default", () => {
    expect(ArenaRules.DEFAULT.settings()).toEqual({
      startingHealth: 10,
      attackDamage: 2,
      trapDamage: 1,
      roundCap: 100,
    });
  });
  it("reports the default round cap", () => {
    expect(ArenaRules.DEFAULT.roundCap()).toBe(100);
  });
  it("changes only the round cap", () => {
    expect(ArenaRules.DEFAULT.withRoundCap(12)).toEqual({
      startingHealth: 10,
      attackDamage: 2,
      trapDamage: 1,
      roundCap: 12,
    });
  });
});

describe("ArenaSetup create properties", () => {
  const seeds = fc.integer({ min: 0, max: 2 ** 32 - 1 });
  const identities = fc.record({
    seed: seeds,
    generatorVersion: fc.integer({ min: 0, max: 3 }),
    recipe: fc.constant(AppearanceGenerator.CURRENT.create(1).recipe),
  });
  it("derives the same arena from a seed however many appearances were generated before", () => {
    fc.assert(
      fc.property(seeds, fc.array(identities, { maxLength: 20 }), (seed, cosmetic) => {
        const before = arenaFor(seed);
        for (const identity of cosmetic) {
          AppearanceGenerator.CURRENT.generate(identity);
        }
        expect(arenaFor(seed)).toEqual(before);
      }),
    );
  });
  it("orders turns as a permutation of the actors for every seed", () => {
    fc.assert(
      fc.property(seeds, (seed) => {
        expect([...arenaFor(seed).order].sort()).toEqual(["hero", "zombie"]);
      }),
    );
  });
});
