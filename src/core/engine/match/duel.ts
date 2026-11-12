import type { ActorState } from "../../contracts/state";
import { activeActors } from "../turn/roster";
import type { Referee } from "./loop";

export const DUEL_REASONS = {
  lastStanding: "last-standing",
  noSurvivors: "no-survivors",
  higherHealth: "higher-health",
  equalHealth: "equal-health",
} as const;

export type DuelReason = (typeof DUEL_REASONS)[keyof typeof DUEL_REASONS];

export type DuelVerdict = { readonly winnerId: string | undefined; readonly reason: DuelReason };

export const duelReferee: Referee<DuelVerdict> = {
  judge(state) {
    const survivors = activeActors(state);
    return survivors.length > 1 ? undefined : survivorVerdict(survivors);
  },
  conclude(state) {
    const [leader, runnerUp] = [...activeActors(state)].sort(
      (first, second) => second.health - first.health,
    );
    return leader?.health === runnerUp?.health ? draw() : healthVerdict(leader);
  },
};

function survivorVerdict(survivors: readonly ActorState[]): DuelVerdict {
  const [winner] = survivors;
  return winner === undefined
    ? { winnerId: undefined, reason: DUEL_REASONS.noSurvivors }
    : { winnerId: winner.id, reason: DUEL_REASONS.lastStanding };
}

function healthVerdict(leader: ActorState | undefined): DuelVerdict {
  return { winnerId: leader?.id, reason: DUEL_REASONS.higherHealth };
}

function draw(): DuelVerdict {
  return { winnerId: undefined, reason: DUEL_REASONS.equalHealth };
}
