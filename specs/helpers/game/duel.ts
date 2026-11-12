import type { ArenaEvent } from "@src/core/contracts/event";
import type { TurnRecord } from "@src/core/contracts/turn";
import type { DuelVerdict } from "@src/core/engine/match/duel";
import { PLAYER_ID, RIVAL_ID } from "@src/core/opponents/duel";
import { createReplay, type Replay } from "@src/core/replay/record";
import { specActor, specArena } from "./arena";

export const LAST_STANDING: DuelVerdict = { winnerId: RIVAL_ID, reason: "last-standing" };

export function specTurn(round: number, events: readonly ArenaEvent[]): TurnRecord {
  return {
    round,
    actorId: PLAYER_ID,
    decision: { kind: "action", action: { type: "wait" } },
    logs: [],
    events,
  };
}

export function blockedNorth(round: number): TurnRecord {
  return specTurn(round, [
    {
      kind: "move-blocked",
      actorId: PLAYER_ID,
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
    [specActor(PLAYER_ID, { x: 0, y: 0 }), specActor(RIVAL_ID, { x: 2, y: 2 }, { health: 6 })],
  );
  return createReplay({
    scenario: { id: "pit/spec", version: 1 },
    seed: 1,
    combatants: [
      {
        actorId: PLAYER_ID,
        role: "player",
        appearance: { seed: 1, generatorVersion: 1 },
        language: "javascript",
      },
      {
        actorId: RIVAL_ID,
        role: "opponent",
        appearance: { seed: 2, generatorVersion: 1 },
        language: "javascript",
      },
    ],
    match: { initial, turns, final: initial, verdict },
  });
}
