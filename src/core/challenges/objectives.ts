import { EVENT_KINDS } from "../contracts/event";
import { ACTOR_STATUSES, type ArenaState, CELL_KINDS } from "../contracts/state";
import type { TurnRecord } from "../contracts/turn";
import type { Referee } from "../engine/match/loop";
import { Board } from "../engine/space/board";
import { requireActor } from "../engine/turn/roster";
import { CHALLENGE_REASONS, type ChallengeVerdict, OBJECTIVE_KINDS, type Objective } from "./types";

export const HERO_ID = "hero";

type ObjectiveRules = Referee<ChallengeVerdict>;

type ObjectiveOf<Kind extends Objective["kind"]> = Extract<Objective, { kind: Kind }>;

type RefereeFactories = {
  readonly [Kind in Objective["kind"]]: (objective: ObjectiveOf<Kind>) => ObjectiveRules;
};

export function objectiveReferee(objective: Objective): ObjectiveRules {
  const factory = REFEREES[objective.kind] as (objective: Objective) => ObjectiveRules;
  return factory(objective);
}

const reachExit: ObjectiveRules = {
  judge: (state, turn) => faultVerdict(state) ?? trapVerdict(turn) ?? exitVerdict(state),
  conclude: () => failed(CHALLENGE_REASONS.outOfRounds),
};

const stayResponsive: ObjectiveRules = {
  judge: (state) => faultVerdict(state) ?? heroDefeatedVerdict(state),
  conclude: () => passed(CHALLENGE_REASONS.stayedResponsive),
};

function defeatTargets(targetIds: readonly string[]): ObjectiveRules {
  return {
    judge: (state, turn) =>
      faultVerdict(state) ??
      rejectionVerdict(turn) ??
      bystanderVerdict(turn, targetIds) ??
      defeatedVerdict(state, targetIds),
    conclude: () =>
      targetIds.length === 0
        ? passed(CHALLENGE_REASONS.heldBack)
        : failed(CHALLENGE_REASONS.targetsRemaining),
  };
}

const REFEREES: RefereeFactories = {
  [OBJECTIVE_KINDS.reachExit]: () => reachExit,
  [OBJECTIVE_KINDS.stayResponsive]: () => stayResponsive,
  [OBJECTIVE_KINDS.defeatTargets]: (objective) => defeatTargets(objective.targetIds),
};

function defeatedVerdict(
  state: ArenaState,
  targetIds: readonly string[],
): ChallengeVerdict | undefined {
  const defeated = (id: string) => requireActor(state, id).status === ACTOR_STATUSES.defeated;
  const done = targetIds.length > 0 && targetIds.every(defeated);
  return done ? passed(CHALLENGE_REASONS.targetsDefeated) : undefined;
}

function heroDefeatedVerdict(state: ArenaState): ChallengeVerdict | undefined {
  const defeated = requireActor(state, HERO_ID).status === ACTOR_STATUSES.defeated;
  return defeated ? failed(CHALLENGE_REASONS.heroDefeated) : undefined;
}

function bystanderVerdict(
  turn: TurnRecord,
  targetIds: readonly string[],
): ChallengeVerdict | undefined {
  const struck = turn.events.some(
    (event) =>
      event.kind === EVENT_KINDS.attacked &&
      event.actorId === HERO_ID &&
      !targetIds.includes(event.targetId),
  );
  return struck ? failed(CHALLENGE_REASONS.attackedBystander) : undefined;
}

function faultVerdict(state: ArenaState): ChallengeVerdict | undefined {
  return requireActor(state, HERO_ID).status === ACTOR_STATUSES.faulted
    ? failed(CHALLENGE_REASONS.faulted)
    : undefined;
}

function trapVerdict(turn: TurnRecord): ChallengeVerdict | undefined {
  const sprung = turn.events.some(
    (event) => event.kind === EVENT_KINDS.trapTriggered && event.actorId === HERO_ID,
  );
  return sprung ? failed(CHALLENGE_REASONS.steppedOnTrap) : undefined;
}

function rejectionVerdict(turn: TurnRecord): ChallengeVerdict | undefined {
  const rejected = turn.events.some(
    (event) => event.kind === EVENT_KINDS.attackRejected && event.actorId === HERO_ID,
  );
  return rejected ? failed(CHALLENGE_REASONS.attackRejected) : undefined;
}

function exitVerdict(state: ArenaState): ChallengeVerdict | undefined {
  const hero = requireActor(state, HERO_ID);
  const onExit = new Board(state.board).cellAt(hero.position) === CELL_KINDS.exit;
  return onExit ? passed(CHALLENGE_REASONS.reachedExit) : undefined;
}

function passed(reason: ChallengeVerdict["reason"]): ChallengeVerdict {
  return { passed: true, reason };
}

function failed(reason: ChallengeVerdict["reason"]): ChallengeVerdict {
  return { passed: false, reason };
}
