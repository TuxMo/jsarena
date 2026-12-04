import { specActor, specArena } from "@specs/helpers/game/arena";
import type { TurnRecord } from "@src/core/contracts/turn";
import { FramePresentation } from "@src/core/renderer/presentation";
import type { Combatant, ReplayFrame } from "@src/core/replay/record";
import { describe, expect, it } from "vitest";

const combatants: Combatant[] = [
  {
    actorId: "hero",
    role: "player",
    appearance: {
      seed: 1,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    },
  },
  {
    actorId: "ghost",
    role: "opponent",
    appearance: {
      seed: 2,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    },
  },
];

const labels = new Map([
  ["hero", "You"],
  ["ghost", "Hungry Chaser"],
]);

const state = specArena(
  ["....", "...."],
  [specActor("hero", { x: 1, y: 0 }), specActor("ghost", { x: 2, y: 0 }, { health: 6 })],
);

function turnOf(events: TurnRecord["events"]): TurnRecord {
  return {
    round: 3,
    actorId: "hero",
    decision: { kind: "action", action: { type: "wait" } },
    logs: [],
    events,
  };
}

function present(frame: ReplayFrame, outcomeWinnerId?: string) {
  return FramePresentation.of({
    frame,
    combatants,
    labels,
    ...(outcomeWinnerId === undefined ? {} : { outcome: { winnerId: outcomeWinnerId } }),
  }).present();
}

describe("FramePresentation", () => {
  it("shows every combatant at its position with its health, role, and label", () => {
    expect(
      present({ turn: undefined, state }).actors.map((actor) => [
        actor.actorId,
        actor.role,
        actor.label,
        actor.position,
        actor.health,
      ]),
    ).toEqual([
      ["hero", "player", "You", { x: 1, y: 0 }, 10],
      ["ghost", "opponent", "Hungry Chaser", { x: 2, y: 0 }, 6],
    ]);
  });

  it("starts everyone neutral and looking ahead before the first turn", () => {
    expect(
      present({ turn: undefined, state }).actors.map((actor) => [actor.expression, actor.gaze]),
    ).toEqual([
      ["neutral", { x: 0, y: 0 }],
      ["neutral", { x: 0, y: 0 }],
    ]);
  });

  it("makes the attacker focus on its target and look toward it", () => {
    const frame = {
      turn: turnOf([
        { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 6 },
      ]),
      state,
    };
    expect(present(frame).actors[0]).toMatchObject({
      expression: "focused",
      pose: "lunge",
      gaze: { x: 1, y: 0 },
    });
  });

  it("faces a mover in its direction of travel", () => {
    const frame = {
      turn: turnOf([
        {
          kind: "moved",
          actorId: "hero",
          direction: "south",
          from: { x: 1, y: 0 },
          to: { x: 1, y: 1 },
        },
      ]),
      state,
    };
    expect(present(frame).actors[0]?.gaze).toEqual({ x: 0, y: 1 });
  });

  it("highlights the cell that blocked a move", () => {
    const frame = {
      turn: turnOf([
        {
          kind: "move-blocked",
          actorId: "hero",
          direction: "north",
          cell: { x: 1, y: -1 },
          reason: "edge",
        },
      ]),
      state,
    };
    expect(present(frame).highlights).toEqual([{ x: 1, y: -1 }]);
  });

  it("marks the cell an attack landed on", () => {
    const frame = {
      turn: turnOf([
        { kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 6 },
      ]),
      state,
    };
    expect(present(frame).highlights).toEqual([{ x: 2, y: 0 }]);
  });

  it("marks the cell a rejected attack aimed at", () => {
    const frame = {
      turn: turnOf([
        { kind: "attack-rejected", actorId: "hero", targetId: "ghost", reason: "not-adjacent" },
      ]),
      state,
    };
    expect(present(frame).highlights).toEqual([{ x: 2, y: 0 }]);
  });

  it("marks nothing when a rejected attack named no one on the board", () => {
    const frame = {
      turn: turnOf([
        { kind: "attack-rejected", actorId: "hero", targetId: "nobody", reason: "unknown" },
      ]),
      state,
    };
    expect(present(frame).highlights).toEqual([]);
  });

  it("keeps a faulted combatant stunned on later frames", () => {
    const faulted = {
      ...state,
      actors: state.actors.map((actor) =>
        actor.id === "hero" ? { ...actor, status: "faulted" as const } : actor,
      ),
    };
    expect(present({ turn: undefined, state: faulted }).actors[0]?.expression).toBe("stunned");
  });

  it("shows a defeated combatant collapsed", () => {
    const fallen = {
      ...state,
      actors: state.actors.map((actor) =>
        actor.id === "ghost" ? { ...actor, status: "defeated" as const, health: 0 } : actor,
      ),
    };
    expect(present({ turn: undefined, state: fallen }).actors[1]).toMatchObject({
      status: "defeated",
      pose: "collapse",
    });
  });

  it("celebrates the winner and subdues the rest at the end", () => {
    expect(
      present({ turn: undefined, state }, "hero").actors.map((actor) => [
        actor.expression,
        actor.pose,
      ]),
    ).toEqual([
      ["joyful", "victory"],
      ["neutral", "slump"],
    ]);
  });

  it("leaves a defeated loser collapsed rather than slumped at the end", () => {
    const fallen = {
      ...state,
      actors: state.actors.map((actor) =>
        actor.id === "ghost" ? { ...actor, status: "defeated" as const, health: 0 } : actor,
      ),
    };
    expect(present({ turn: undefined, state: fallen }, "hero").actors[1]?.pose).toBe("collapse");
  });

  it("reports the round being shown", () => {
    expect(present({ turn: undefined, state: { ...state, round: 4 } }).round).toBe(4);
  });

  it("falls back to the actor ID when no label is given", () => {
    const unlabeled = FramePresentation.of({
      frame: { turn: undefined, state },
      combatants,
      labels: new Map(),
    }).present();
    expect(unlabeled.actors[1]?.label).toBe("ghost");
  });

  it("omits combatants that are absent from the frame state", () => {
    const partial = {
      ...state,
      actors: state.actors.filter((actor) => actor.id === "hero"),
    };
    expect(
      present({ turn: undefined, state: partial }).actors.map((actor) => actor.actorId),
    ).toEqual(["hero"]);
  });
});
