import { specActor, specArena } from "@specs/helpers/game/arena";
import type { TurnRecord } from "@src/core/contracts/turn";
import { ENGINE_VERSION, REPLAY_SCHEMA_VERSION } from "@src/core/contracts/versions";
import type { MatchRecord } from "@src/core/engine/match/loop";
import { createReplay, replayFrames } from "@src/core/replay/record";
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
  { actorId: "hero", role: "player", appearance: { seed: 11, generatorVersion: 1 } },
  { actorId: "ghost", role: "opponent", appearance: { seed: 22, generatorVersion: 1 } },
] as const;

const replay = createReplay({
  scenario: { id: "duel-pit", version: 1 },
  seed: 5,
  combatants,
  match,
});

describe("createReplay", () => {
  it("stamps the replay with the schema and engine versions", () => {
    expect([replay.schemaVersion, replay.engineVersion]).toEqual([
      REPLAY_SCHEMA_VERSION,
      ENGINE_VERSION,
    ]);
  });

  it("keeps the scenario, seed, combatant appearances, turns, and verdict", () => {
    expect(replay).toMatchObject({
      scenario: { id: "duel-pit", version: 1 },
      seed: 5,
      combatants,
      turns,
      verdict: { outcome: "draw" },
    });
  });

  it("snapshots appearance so later changes to the caller's data do not alter it", () => {
    const appearance = { seed: 1, generatorVersion: 1 };
    const snapshot = createReplay({
      scenario: { id: "s", version: 1 },
      seed: 1,
      combatants: [{ actorId: "hero", role: "player", appearance }],
      match,
    });
    appearance.seed = 99;
    expect(snapshot.combatants[0]?.appearance.seed).toBe(1);
  });
});

describe("replayFrames", () => {
  const frames = replayFrames(replay);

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
    const empty = createReplay({
      scenario: { id: "s", version: 1 },
      seed: 1,
      combatants,
      match: { ...match, turns: [] },
    });
    expect(replayFrames(empty)).toEqual([{ turn: undefined, state: initial }]);
  });
});
