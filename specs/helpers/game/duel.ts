import type { ArenaEvent } from "@src/core/contracts/event";
import type { TurnRecord } from "@src/core/contracts/turn";
import type { DuelVerdict } from "@src/core/engine/match/duel";
import { DuelSide } from "@src/core/opponents/duel";
import { type Replay, ReplayBuilder } from "@src/core/replay/record";
import { specActor, specArena } from "./arena";

export const LAST_STANDING: DuelVerdict = { winnerId: DuelSide.RIVAL.id, reason: "last-standing" };

export function specTurn(round: number, events: readonly ArenaEvent[]): TurnRecord {
  return {
    round,
    actorId: DuelSide.PLAYER.id,
    decision: { kind: "action", action: { type: "wait" } },
    logs: [],
    events,
  };
}

export function blockedNorth(round: number): TurnRecord {
  return specTurn(round, [
    {
      kind: "move-blocked",
      actorId: DuelSide.PLAYER.id,
      direction: "north",
      cell: { x: 0, y: -1 },
      reason: "edge",
    },
  ]);
}

export function specDuelReplay(
  turns: readonly TurnRecord[],
  verdict: DuelVerdict = LAST_STANDING,
): Replay<DuelVerdict> {
  const initial = specArena(
    ["...", "...", "..."],
    [
      specActor(DuelSide.PLAYER.id, { x: 0, y: 0 }),
      specActor(DuelSide.RIVAL.id, { x: 2, y: 2 }, { health: 6 }),
    ],
  );
  return new ReplayBuilder({
    scenario: { id: "pit/spec", version: 1 },
    seed: 1,
    combatants: [
      {
        actorId: DuelSide.PLAYER.id,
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
        language: "javascript",
      },
      {
        actorId: DuelSide.RIVAL.id,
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
        language: "javascript",
      },
    ],
    match: { initial, turns, final: initial, verdict },
  }).build();
}
