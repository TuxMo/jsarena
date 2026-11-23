import { specActor, specArena } from "@specs/helpers/game/arena";
import type { Decision } from "@src/core/contracts/decision";
import type { TurnRecord } from "@src/core/contracts/turn";
import type { MatchRecord } from "@src/core/engine/match/loop";
import { ReplayFrames } from "@src/core/replay/frames";
import { ReplayBuilder } from "@src/core/replay/record";
import { describe, expect, it } from "vitest";

const initial = specArena(
  ["...."],
  [specActor("hero", { x: 0, y: 0 }), specActor("ghost", { x: 3, y: 0 })],
);

const turns: TurnRecord[] = [
  {
    round: 1,
    actorId: "hero",
    decision: { kind: "action", action: { type: "move", direction: "east" } },
    logs: ["step"],
    events: [
      {
        kind: "moved",
        actorId: "hero",
        direction: "east",
        from: { x: 0, y: 0 },
        to: { x: 1, y: 0 },
      },
    ],
  },
  {
    round: 1,
    actorId: "ghost",
    decision: { kind: "action", action: { type: "move", direction: "west" } },
    logs: [],
    events: [
      {
        kind: "moved",
        actorId: "ghost",
        direction: "west",
        from: { x: 3, y: 0 },
        to: { x: 2, y: 0 },
      },
    ],
  },
  {
    round: 2,
    actorId: "hero",
    decision: { kind: "action", action: { type: "attack", target: "ghost" } },
    logs: [],
    events: [{ kind: "attacked", actorId: "hero", targetId: "ghost", damage: 2, health: 8 }],
  },
];

const match: MatchRecord<{ readonly outcome: string }> = {
  initial,
  turns,
  final: { ...initial, round: 2 },
  verdict: { outcome: "draw" },
};

const combatants = [
  {
    actorId: "hero",
    role: "player",
    appearance: {
      seed: 11,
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
      seed: 22,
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
] as const;

const replay = new ReplayBuilder({
  scenario: { id: "duel-pit", version: 1 },
  seed: 5,
  combatants,
  match,
}).build();

describe("ReplayFrames.all", () => {
  const frames = ReplayFrames.of(replay).all();

  it("starts with the initial state and no turn", () => {
    expect([frames[0]?.turn, frames[0]?.state]).toEqual([undefined, initial]);
  });

  it("adds one frame per recorded turn", () => {
    expect(frames).toHaveLength(turns.length + 1);
  });

  it("reconstructs each frame's state from the recorded events", () => {
    const ghost = frames[3]?.state.actors.find((actor) => actor.id === "ghost");
    expect(ghost).toMatchObject({ position: { x: 2, y: 0 }, health: 8 });
  });

  it("stamps each frame with its turn's round", () => {
    expect(frames.map((frame) => frame.state.round)).toEqual([1, 1, 1, 2]);
  });

  it("opens a replay with no turns at the initial state's round", () => {
    const empty = new ReplayBuilder({
      scenario: { id: "s", version: 1 },
      seed: 1,
      combatants,
      match: { ...match, turns: [] },
    }).build();
    expect(ReplayFrames.of(empty).all()).toEqual([{ turn: undefined, state: initial }]);
  });
});

const WAIT: Decision = { kind: "action", action: { type: "wait" } };
const TIMEOUT = { kind: "timeout" as const, detail: "250" };
const INVALID = { kind: "invalid-result" as const, detail: "no-result" };
function turn(actorId: string, decision: Decision): TurnRecord {
  return { round: 1, actorId, decision, logs: [], events: [] };
}
function replayOf(turns: readonly TurnRecord[]) {
  const initial = specArena(
    ["..."],
    [specActor("hero", { x: 0, y: 0 }), specActor("ghost", { x: 2, y: 0 })],
  );
  return new ReplayBuilder({
    scenario: { id: "spec", version: 1 },
    seed: 1,
    combatants: [],
    match: { initial, turns, final: initial, verdict: undefined },
  }).build();
}
describe("ReplayFrames.firstProblem", () => {
  it("finds nothing when every decision was an action", () => {
    expect(ReplayFrames.of(replayOf([turn("hero", WAIT)])).firstProblem("hero")).toBeUndefined();
  });
  it("finds the actor's first invalid action", () => {
    const replay = replayOf([
      turn("hero", WAIT),
      turn("hero", { kind: "invalid", diagnostic: INVALID }),
    ]);
    expect(ReplayFrames.of(replay).firstProblem("hero")).toEqual(INVALID);
  });
  it("finds the actor's first fault before any later problem", () => {
    const replay = replayOf([
      turn("hero", { kind: "fault", diagnostic: TIMEOUT }),
      turn("hero", { kind: "invalid", diagnostic: INVALID }),
    ]);
    expect(ReplayFrames.of(replay).firstProblem("hero")).toEqual(TIMEOUT);
  });
  it("ignores problems that belong to other monsters", () => {
    const replay = replayOf([
      turn("ghost", { kind: "fault", diagnostic: TIMEOUT }),
      turn("hero", WAIT),
    ]);
    expect(ReplayFrames.of(replay).firstProblem("hero")).toBeUndefined();
  });
});
