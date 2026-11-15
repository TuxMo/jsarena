import type { ArenaEvent } from "@src/core/contracts/event";
import { EventDescriber } from "@src/core/ui/text/events";
import { describe, expect, it } from "vitest";

const names = new Map([
  ["hero", "You"],
  ["ghost", "Hungry Chaser"],
]);
const nameOf = (id: string) => names.get(id) ?? id;

describe("EventDescriber", () => {
  it.each<[string, ArenaEvent, string]>([
    [
      "a move",
      {
        kind: "moved",
        actorId: "hero",
        direction: "east",
        from: { x: 0, y: 0 },
        to: { x: 1, y: 0 },
      },
      "You moved east to (1, 0).",
    ],
    [
      "a move into a wall",
      {
        kind: "move-blocked",
        actorId: "hero",
        direction: "north",
        cell: { x: 1, y: 0 },
        reason: "wall",
      },
      "You tried to move north, but a wall is in the way at (1, 0).",
    ],
    [
      "a move off the map",
      {
        kind: "move-blocked",
        actorId: "hero",
        direction: "west",
        cell: { x: -1, y: 0 },
        reason: "edge",
      },
      "You tried to move west, but that is the edge of the map at (-1, 0).",
    ],
    [
      "a move into another monster",
      {
        kind: "move-blocked",
        actorId: "hero",
        direction: "east",
        cell: { x: 2, y: 0 },
        reason: "occupied",
      },
      "You tried to move east, but another monster is standing there at (2, 0).",
    ],
    [
      "a trap",
      { kind: "trap-triggered", actorId: "hero", cell: { x: 3, y: 0 }, damage: 1, health: 9 },
      "You stepped on a trap at (3, 0) and lost 1 health (9 left).",
    ],
    [
      "an attack",
      { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 6 },
      "You attacked Hungry Chaser for 2 damage (6 health left).",
    ],
    [
      "an attack out of reach",
      { kind: "attack-rejected", actorId: "ghost", targetId: "hero", reason: "not-adjacent" },
      "Hungry Chaser tried to attack You, but that target is not adjacent. Attacks reach one step.",
    ],
    [
      "an attack on nobody",
      { kind: "attack-rejected", actorId: "hero", targetId: "phantom", reason: "unknown" },
      "You tried to attack phantom, but no enemy has that ID.",
    ],
    [
      "an attack on itself",
      { kind: "attack-rejected", actorId: "hero", targetId: "hero", reason: "self" },
      "You tried to attack You, but a monster cannot attack itself.",
    ],
    [
      "an attack on the fallen",
      { kind: "attack-rejected", actorId: "hero", targetId: "ghost", reason: "defeated" },
      "You tried to attack Hungry Chaser, but that target is already defeated.",
    ],
    ["a defeat", { kind: "defeated", actorId: "ghost" }, "Defeated: Hungry Chaser."],
    ["the player's defeat", { kind: "defeated", actorId: "hero" }, "Defeated: You."],
    ["a wait", { kind: "waited", actorId: "hero" }, "You waited."],
    [
      "an invalid action",
      {
        kind: "action-invalid",
        actorId: "hero",
        diagnostic: { kind: "invalid-result", detail: "unknown-direction" },
      },
      'You returned an action the arena does not understand and waited instead. direction must be "north", "east", "south", or "west".',
    ],
    [
      "a fault",
      { kind: "faulted", actorId: "hero", diagnostic: { kind: "timeout", detail: "250" } },
      "You stopped. The strategy ran out of time.",
    ],
  ])("describes %s", (_description, event, line) => {
    void _description;
    expect(new EventDescriber(nameOf).line(event)).toBe(line);
  });

  it("uses the acting monster's language for advice", () => {
    const event = {
      kind: "action-invalid" as const,
      actorId: "hero",
      diagnostic: { kind: "unsupported-result" as const, detail: "decide" },
    };
    expect([
      new EventDescriber(nameOf, { of: () => "javascript" }).line(event),
      new EventDescriber(nameOf).line(event),
    ]).toEqual([
      "You returned an action the arena does not understand and waited instead. Remove async and await, and return the action object directly.",
      "You returned an action the arena does not understand and waited instead. Return the action directly instead of waiting for it.",
    ]);
  });
});
