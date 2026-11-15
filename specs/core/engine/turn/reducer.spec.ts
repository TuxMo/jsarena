import { specActor, specArena } from "@specs/helpers/game/arena";
import { ArenaReducer } from "@src/core/engine/turn/reducer";
import { describe, expect, it } from "vitest";

const arena = specArena(
  ["...", "..."],
  [specActor("hero", { x: 0, y: 0 }), specActor("ghost", { x: 1, y: 0 })],
);

function actor(state: typeof arena, id: string) {
  return state.actors.find((candidate) => candidate.id === id);
}

describe("ArenaReducer apply", () => {
  it("relocates a moved actor", () => {
    const next = new ArenaReducer(arena).apply({
      kind: "moved",
      actorId: "hero",
      direction: "south",
      from: { x: 0, y: 0 },
      to: { x: 0, y: 1 },
    });
    expect(actor(next, "hero")?.position).toEqual({ x: 0, y: 1 });
  });

  it("sets the health reported by a trap", () => {
    const next = new ArenaReducer(arena).apply({
      kind: "trap-triggered",
      actorId: "hero",
      cell: { x: 0, y: 0 },
      damage: 1,
      health: 9,
    });
    expect(actor(next, "hero")?.health).toBe(9);
  });

  it("sets the target's health after an attack, not the attacker's", () => {
    const next = new ArenaReducer(arena).apply({
      kind: "attacked",
      actorId: "hero",
      targetId: "ghost",
      damage: 2,
      health: 8,
    });
    expect([actor(next, "ghost")?.health, actor(next, "hero")?.health]).toEqual([8, 10]);
  });

  it("marks a defeated actor", () => {
    expect(
      actor(new ArenaReducer(arena).apply({ kind: "defeated", actorId: "ghost" }), "ghost")?.status,
    ).toBe("defeated");
  });

  it("marks a faulted actor", () => {
    const next = new ArenaReducer(arena).apply({
      kind: "faulted",
      actorId: "hero",
      diagnostic: { kind: "timeout", detail: "slow" },
    });
    expect(actor(next, "hero")?.status).toBe("faulted");
  });

  it.each([
    { kind: "waited", actorId: "hero" },
    {
      kind: "move-blocked",
      actorId: "hero",
      direction: "north",
      cell: { x: 0, y: -1 },
      reason: "edge",
    },
    { kind: "attack-rejected", actorId: "hero", targetId: "nobody", reason: "unknown" },
    {
      kind: "action-invalid",
      actorId: "hero",
      diagnostic: { kind: "invalid-result", detail: "bad" },
    },
  ] as const)("leaves state untouched for $kind", (event) => {
    expect(new ArenaReducer(arena).apply(event)).toBe(arena);
  });
});

describe("ArenaReducer applyAll", () => {
  it("applies events in order", () => {
    const next = new ArenaReducer(arena).applyAll([
      { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 0 },
      { kind: "defeated", actorId: "ghost" },
    ]);
    expect(actor(next, "ghost")).toMatchObject({ health: 0, status: "defeated" });
  });

  it("does not mutate the original state", () => {
    new ArenaReducer(arena).applyAll([{ kind: "defeated", actorId: "ghost" }]);
    expect(actor(arena, "ghost")?.status).toBe("active");
  });
});
