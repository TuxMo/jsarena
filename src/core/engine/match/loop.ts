import type { DecisionResult } from "../../contracts/decision";
import type { ArenaState } from "../../contracts/state";
import type { TurnRecord } from "../../contracts/turn";
import type { PlayerView } from "../../contracts/view";
import { applyEvents } from "../turn/reducer";
import { findActor, isActive } from "../turn/roster";
import { resolveDecision } from "../turn/rules";
import { buildView } from "../turn/view";

export type Decider = { decide(view: PlayerView): Promise<DecisionResult> };

export type Referee<Verdict> = {
  judge(state: ArenaState, turn: TurnRecord): Verdict | undefined;
  conclude(state: ArenaState): Verdict;
};

export type MatchSetup<Verdict> = {
  readonly initial: ArenaState;
  readonly deciders: ReadonlyMap<string, Decider>;
  readonly referee: Referee<Verdict>;
  readonly onTurn?: (turn: TurnRecord) => void;
};

export type MatchRecord<Verdict> = {
  readonly initial: ArenaState;
  readonly turns: readonly TurnRecord[];
  readonly final: ArenaState;
  readonly verdict: Verdict;
};

type Progress<Verdict> = {
  readonly state: ArenaState;
  readonly turns: readonly TurnRecord[];
  readonly verdict: Verdict | undefined;
};

export async function runMatch<Verdict>(setup: MatchSetup<Verdict>): Promise<MatchRecord<Verdict>> {
  const progress = await playRounds(setup, { state: setup.initial, turns: [], verdict: undefined });
  const verdict = progress.verdict ?? setup.referee.conclude(progress.state);
  return { initial: setup.initial, turns: progress.turns, final: progress.state, verdict };
}

async function playRounds<Verdict>(
  setup: MatchSetup<Verdict>,
  start: Progress<Verdict>,
): Promise<Progress<Verdict>> {
  let progress = start;
  for (
    let round = 1;
    round <= setup.initial.rules.roundCap && progress.verdict === undefined;
    round += 1
  ) {
    progress = await playRound(setup, { ...progress, state: { ...progress.state, round } });
  }
  return progress;
}

async function playRound<Verdict>(
  setup: MatchSetup<Verdict>,
  start: Progress<Verdict>,
): Promise<Progress<Verdict>> {
  let progress = start;
  for (const actorId of start.state.order) {
    progress = await playTurn(setup, progress, actorId);
  }
  return progress;
}

async function playTurn<Verdict>(
  setup: MatchSetup<Verdict>,
  progress: Progress<Verdict>,
  actorId: string,
): Promise<Progress<Verdict>> {
  if (progress.verdict !== undefined || !isActive(findActor(progress.state, actorId))) {
    return progress;
  }
  const result = await deciderFor(setup, actorId).decide(buildView(progress.state, actorId));
  const events = resolveDecision(progress.state, actorId, result.decision);
  return recordTurn(setup, progress, { ...result, round: progress.state.round, actorId, events });
}

function recordTurn<Verdict>(
  setup: MatchSetup<Verdict>,
  progress: Progress<Verdict>,
  turn: TurnRecord,
): Progress<Verdict> {
  const state = applyEvents(progress.state, turn.events);
  setup.onTurn?.(turn);
  return { state, turns: [...progress.turns, turn], verdict: setup.referee.judge(state, turn) };
}

function deciderFor<Verdict>(setup: MatchSetup<Verdict>, actorId: string): Decider {
  const decider = setup.deciders.get(actorId);
  if (decider === undefined) {
    throw new RangeError(`No decider for actor "${actorId}"`);
  }
  return decider;
}
