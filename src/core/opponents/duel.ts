import type { AppearanceIdentity } from "../contracts/appearance";
import type { BoardLayout } from "../contracts/state";
import type { Strategy } from "../contracts/strategy";
import type { TurnRecord } from "../contracts/turn";
import { type DuelVerdict, duelReferee } from "../engine/match/duel";
import { runMatch } from "../engine/match/loop";
import { createArena, DEFAULT_RULES } from "../engine/match/setup";
import { COMBATANT_ROLES, type Combatant, createReplay, type Replay } from "../replay/record";
import { type StrategyRuntime, strategyDecider } from "../sandbox/strategy";
import type { Opponent } from "./roster";

export const PLAYER_ID = "player";
export const RIVAL_ID = "rival";

const DUEL_SEED = 7;
const DUEL_VERSION = 1;

export const DUEL_MAP: BoardLayout = {
  rows: [
    "........",
    "..#.....",
    "....#...",
    ".#....#.",
    ".#....#.",
    "...#....",
    ".....#..",
    "........",
  ],
};

export type DuelAttempt = {
  readonly opponent: Opponent;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
  readonly onTurn?: (turn: TurnRecord) => void;
};

export async function runDuel(
  attempt: DuelAttempt,
  runtime: StrategyRuntime,
): Promise<Replay<DuelVerdict>> {
  const deciders = duelDeciders(attempt, runtime);
  const onTurn = attempt.onTurn ? { onTurn: attempt.onTurn } : {};
  const match = await runMatch({ initial: duelArena(), deciders, referee: duelReferee, ...onTurn });
  const scenario = { id: `pit/${attempt.opponent.id}`, version: DUEL_VERSION };
  return createReplay({ scenario, seed: DUEL_SEED, combatants: duelCombatants(attempt), match });
}

function duelArena() {
  return createArena({
    board: DUEL_MAP,
    placements: [
      { id: PLAYER_ID, team: PLAYER_ID, position: { x: 0, y: 0 } },
      { id: RIVAL_ID, team: RIVAL_ID, position: { x: 7, y: 7 } },
    ],
    rules: DEFAULT_RULES,
    seed: DUEL_SEED,
  });
}

function duelDeciders(attempt: DuelAttempt, runtime: StrategyRuntime) {
  return new Map([
    [PLAYER_ID, strategyDecider(runtime, attempt.strategy)],
    [RIVAL_ID, strategyDecider(runtime, attempt.opponent.strategy)],
  ]);
}

function duelCombatants({ strategy, appearance, opponent }: DuelAttempt): Combatant[] {
  return [
    { actorId: PLAYER_ID, role: COMBATANT_ROLES.player, appearance, language: strategy.language },
    {
      actorId: RIVAL_ID,
      role: COMBATANT_ROLES.opponent,
      appearance: opponent.appearance,
      language: opponent.strategy.language,
    },
  ];
}
