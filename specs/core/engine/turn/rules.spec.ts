import { specActor, specArena } from "@specs/helpers/game/arena";
import type { Action } from "@src/core/contracts/action";
import type { Decision } from "@src/core/contracts/decision";
import { Turn } from "@src/core/engine/turn/rules";
import { describe, expect, it } from "vitest";

function act(action: Action): Decision {
  return { kind: "action", action };
}

const hero = specActor("hero", { x: 1, y: 1 });

describe("moves", () => {
  const arena = specArena([".#.", "...", ".^."], [hero, specActor("ghost", { x: 2, y: 1 })]);

  it("moves into an open floor cell", () => {
    expect(Turn.of(arena, "hero").resolve(act({ type: "move", direction: "west" }))).toEqual([
      {
        kind: "moved",
        actorId: "hero",
        direction: "west",
        from: { x: 1, y: 1 },
        to: { x: 0, y: 1 },
      },
    ]);
  });

  it("is blocked by a wall and names the blocking cell", () => {
    expect(Turn.of(arena, "hero").resolve(act({ type: "move", direction: "north" }))).toEqual([
      {
        kind: "move-blocked",
        actorId: "hero",
        direction: "north",
        cell: { x: 1, y: 0 },
        reason: "wall",
      },
    ]);
  });

  it("is blocked by an active actor", () => {
    const [event] = Turn.of(arena, "hero").resolve(act({ type: "move", direction: "east" }));
    expect(event).toMatchObject({ kind: "move-blocked", reason: "occupied", cell: { x: 2, y: 1 } });
  });

  it("is blocked by the edge of the board", () => {
    const edgeArena = specArena(["."], [specActor("hero", { x: 0, y: 0 })]);
    const [event] = Turn.of(edgeArena, "hero").resolve(act({ type: "move", direction: "south" }));
    expect(event).toMatchObject({ kind: "move-blocked", reason: "edge", cell: { x: 0, y: 1 } });
  });

  it("passes through the cell of a defeated actor", () => {
    const fallen = specActor("ghost", { x: 2, y: 1 }, { status: "defeated", health: 0 });
    const [event] = Turn.of(specArena(["...", "..."], [hero, fallen]), "hero").resolve(
      act({ type: "move", direction: "east" }),
    );
    expect(event?.kind).toBe("moved");
  });

  it("springs a trap after a legal move", () => {
    const events = Turn.of(arena, "hero").resolve(act({ type: "move", direction: "south" }));
    expect(events[1]).toEqual({
      kind: "trap-triggered",
      actorId: "hero",
      cell: { x: 1, y: 2 },
      damage: 1,
      health: 9,
    });
  });

  it("defeats an actor whose trap damage empties its health", () => {
    const weak = specActor("hero", { x: 1, y: 0 }, { health: 1 });
    const events = Turn.of(specArena(["...", ".^."], [weak]), "hero").resolve(
      act({ type: "move", direction: "south" }),
    );
    expect(events.map((event) => event.kind)).toEqual(["moved", "trap-triggered", "defeated"]);
  });
});

describe("attacks", () => {
  const ghost = specActor("ghost", { x: 2, y: 1 });
  const far = specActor("far", { x: 0, y: 3 });
  const fallen = specActor("fallen", { x: 1, y: 0 }, { status: "defeated", health: 0 });
  const arena = specArena(["...", "...", "...", "..."], [hero, ghost, far, fallen]);

  it("damages an adjacent active target", () => {
    expect(Turn.of(arena, "hero").resolve(act({ type: "attack", target: "ghost" }))).toEqual([
      { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 8 },
    ]);
  });

  it("defeats a target and clamps its health at zero", () => {
    const fragile = specActor("ghost", { x: 2, y: 1 }, { health: 1 });
    const events = Turn.of(specArena(["...", "..."], [hero, fragile]), "hero").resolve(
      act({ type: "attack", target: "ghost" }),
    );
    expect(events).toEqual([
      { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 0 },
      { kind: "defeated", actorId: "ghost" },
    ]);
  });

  it.each([
    ["nobody", "unknown"],
    ["hero", "self"],
    ["fallen", "defeated"],
    ["far", "not-adjacent"],
  ])("rejects an attack on %s as %s", (target, reason) => {
    expect(Turn.of(arena, "hero").resolve(act({ type: "attack", target }))).toEqual([
      { kind: "attack-rejected", actorId: "hero", targetId: target, reason },
    ]);
  });
});

describe("attacks on teammates", () => {
  it("rejects an attack on a monster from the same team", () => {
    const ally = specActor("ally", { x: 2, y: 1 }, { team: "hero" });
    const events = Turn.of(specArena(["...", "..."], [hero, ally]), "hero").resolve(
      act({ type: "attack", target: "ally" }),
    );
    expect(events).toEqual([
      { kind: "attack-rejected", actorId: "hero", targetId: "ally", reason: "ally" },
    ]);
  });
});

describe("other decisions", () => {
  const arena = specArena(["..."], [specActor("hero", { x: 0, y: 0 })]);
  const diagnostic = { kind: "timeout", detail: "Stopped after 100 ms" } as const;

  it("records a wait", () => {
    expect(Turn.of(arena, "hero").resolve(act({ type: "wait" }))).toEqual([
      { kind: "waited", actorId: "hero" },
    ]);
  });

  it("records an invalid result with its diagnostic", () => {
    const invalid: Decision = {
      kind: "invalid",
      diagnostic: { kind: "invalid-result", detail: "Missing type" },
    };
    expect(Turn.of(arena, "hero").resolve(invalid)).toEqual([
      { kind: "action-invalid", actorId: "hero", diagnostic: invalid.diagnostic },
    ]);
  });

  it("records a fault with its diagnostic", () => {
    expect(Turn.of(arena, "hero").resolve({ kind: "fault", diagnostic })).toEqual([
      { kind: "faulted", actorId: "hero", diagnostic },
    ]);
  });

  it("refuses a decision for an unknown actor", () => {
    expect(() => Turn.of(arena, "nobody").resolve(act({ type: "wait" }))).toThrow(
      'Unknown actor "nobody"',
    );
  });
});
