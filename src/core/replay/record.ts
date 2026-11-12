import type { AppearanceIdentity } from "../contracts/appearance";
import type { ArenaState } from "../contracts/state";
import type { LanguageId } from "../contracts/strategy";
import type { TurnRecord } from "../contracts/turn";
import { ENGINE_VERSION, REPLAY_SCHEMA_VERSION } from "../contracts/versions";
import type { MatchRecord } from "../engine/match/loop";
import { applyEvents } from "../engine/turn/reducer";

export const COMBATANT_ROLES = {
  player: "player",
  opponent: "opponent",
  dummy: "dummy",
} as const;

export type CombatantRole = (typeof COMBATANT_ROLES)[keyof typeof COMBATANT_ROLES];

export type Combatant = {
  readonly actorId: string;
  readonly role: CombatantRole;
  readonly appearance: AppearanceIdentity;
  readonly language?: LanguageId;
  readonly name?: string;
};

export type ScenarioReference = { readonly id: string; readonly version: number };

export type Replay<Verdict> = {
  readonly schemaVersion: number;
  readonly engineVersion: number;
  readonly scenario: ScenarioReference;
  readonly seed: number;
  readonly combatants: readonly Combatant[];
  readonly initial: ArenaState;
  readonly turns: readonly TurnRecord[];
  readonly verdict: Verdict;
};

export type ReplayInput<Verdict> = {
  readonly scenario: ScenarioReference;
  readonly seed: number;
  readonly combatants: readonly Combatant[];
  readonly match: MatchRecord<Verdict>;
};

export type ReplayFrame = { readonly turn: TurnRecord | undefined; readonly state: ArenaState };

export function createReplay<Verdict>(input: ReplayInput<Verdict>): Replay<Verdict> {
  const { scenario, seed, match } = input;
  const combatants = input.combatants.map((combatant) => ({
    ...combatant,
    appearance: { ...combatant.appearance },
  }));
  const { initial, turns, verdict } = match;
  return {
    schemaVersion: REPLAY_SCHEMA_VERSION,
    engineVersion: ENGINE_VERSION,
    scenario,
    seed,
    combatants,
    initial,
    turns,
    verdict,
  };
}

export function replayFrames(replay: Replay<unknown>): ReplayFrame[] {
  const frames: ReplayFrame[] = [
    { turn: undefined, state: { ...replay.initial, round: firstRound(replay) } },
  ];
  for (const turn of replay.turns) {
    frames.push(nextFrame(frames, turn));
  }
  return frames;
}

function nextFrame(frames: readonly ReplayFrame[], turn: TurnRecord): ReplayFrame {
  const previous = frames[frames.length - 1] as ReplayFrame;
  return { turn, state: { ...applyEvents(previous.state, turn.events), round: turn.round } };
}

function firstRound(replay: Replay<unknown>): number {
  return replay.turns[0]?.round ?? replay.initial.round;
}
