import { specActor, specArena } from "@specs/helpers/game/arena";
import type { TurnRecord } from "@src/core/contracts/turn";
import { ReleaseVersions } from "@src/core/contracts/versions";
import type { MatchRecord } from "@src/core/engine/match/loop";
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

describe("ReplayBuilder.build", () => {
  it("stamps the replay with the schema and engine versions", () => {
    expect([replay.schemaVersion, replay.engineVersion]).toEqual([
      ReleaseVersions.CURRENT.replaySchema(),
      ReleaseVersions.CURRENT.engine(),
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
    const appearance = {
      seed: 1,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    };
    const snapshot = new ReplayBuilder({
      scenario: { id: "s", version: 1 },
      seed: 1,
      combatants: [{ actorId: "hero", role: "player", appearance }],
      match,
    }).build();
    appearance.seed = 99;
    expect(snapshot.combatants[0]?.appearance.seed).toBe(1);
  });
});
