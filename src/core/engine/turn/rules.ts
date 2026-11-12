import { ACTION_TYPES, type Action, type Direction } from "../../contracts/action";
import { DECISION_KINDS, type Decision } from "../../contracts/decision";
import {
  type ArenaEvent,
  BLOCK_REASONS,
  type BlockReason,
  EVENT_KINDS,
  REJECTION_REASONS,
  type RejectionReason,
} from "../../contracts/event";
import {
  type ActorState,
  type ArenaState,
  CELL_KINDS,
  type CellKind,
  type Coordinates,
} from "../../contracts/state";
import { Board } from "../space/board";
import { manhattanDistance, step } from "../space/position";
import { activeOccupant, findActor, isActive, requireActor } from "./roster";

type Turn = { readonly state: ArenaState; readonly actor: ActorState };

type Step = {
  readonly turn: Turn;
  readonly direction: Direction;
  readonly destination: Coordinates;
};

const TERRAIN_BLOCKS: ReadonlyMap<CellKind | undefined, BlockReason> = new Map<
  CellKind | undefined,
  BlockReason
>([
  [undefined, BLOCK_REASONS.edge],
  [CELL_KINDS.wall, BLOCK_REASONS.wall],
]);

export function resolveDecision(
  state: ArenaState,
  actorId: string,
  decision: Decision,
): ArenaEvent[] {
  const turn = { state, actor: requireActor(state, actorId) };
  if (decision.kind === DECISION_KINDS.action) {
    return resolveAction(turn, decision.action);
  }
  const kind =
    decision.kind === DECISION_KINDS.fault ? EVENT_KINDS.faulted : EVENT_KINDS.actionInvalid;
  return [{ kind, actorId, diagnostic: decision.diagnostic }];
}

function resolveAction(turn: Turn, action: Action): ArenaEvent[] {
  if (action.type === ACTION_TYPES.move) {
    return resolveMove(turn, action.direction);
  }
  if (action.type === ACTION_TYPES.attack) {
    return resolveAttack(turn, action.target);
  }
  return [{ kind: EVENT_KINDS.waited, actorId: turn.actor.id }];
}

function resolveMove(turn: Turn, direction: Direction): ArenaEvent[] {
  const destination = step(turn.actor.position, direction);
  const reason = blockReason(turn.state, destination);
  const move: Step = { turn, direction, destination };
  return reason === undefined ? movedEvents(move) : [blockedEvent(move, reason)];
}

function blockReason(state: ArenaState, destination: Coordinates): BlockReason | undefined {
  const cell = new Board(state.board).cellAt(destination);
  return TERRAIN_BLOCKS.get(cell) ?? occupiedReason(state, destination);
}

function occupiedReason(state: ArenaState, destination: Coordinates): BlockReason | undefined {
  return activeOccupant(state, destination) === undefined ? undefined : BLOCK_REASONS.occupied;
}

function blockedEvent({ turn, direction, destination }: Step, reason: BlockReason): ArenaEvent {
  return {
    kind: EVENT_KINDS.moveBlocked,
    actorId: turn.actor.id,
    direction,
    cell: destination,
    reason,
  };
}

function movedEvents({ turn, direction, destination }: Step): ArenaEvent[] {
  const { actor } = turn;
  const moved = {
    kind: EVENT_KINDS.moved,
    actorId: actor.id,
    direction,
    from: actor.position,
    to: destination,
  };
  return [moved, ...trapEvents(turn, destination)];
}

function trapEvents(turn: Turn, destination: Coordinates): ArenaEvent[] {
  const isTrap = new Board(turn.state.board).cellAt(destination) === CELL_KINDS.trap;
  return isTrap ? triggeredTrap(turn, destination) : [];
}

function triggeredTrap(turn: Turn, destination: Coordinates): ArenaEvent[] {
  const { trapDamage } = turn.state.rules;
  const health = Math.max(0, turn.actor.health - trapDamage);
  const triggered = {
    kind: EVENT_KINDS.trapTriggered,
    actorId: turn.actor.id,
    cell: destination,
    damage: trapDamage,
    health,
  };
  return [triggered, ...defeatEvents(turn.actor.id, health)];
}

function resolveAttack(turn: Turn, targetId: string): ArenaEvent[] {
  const target = findActor(turn.state, targetId);
  if (target === undefined) {
    return [rejectedAttack(turn, targetId, REJECTION_REASONS.unknown)];
  }
  const reason = rejectionReason(turn.actor, target);
  return reason === undefined
    ? landedAttack(turn, target)
    : [rejectedAttack(turn, targetId, reason)];
}

function landedAttack(turn: Turn, target: ActorState): ArenaEvent[] {
  const { attackDamage } = turn.state.rules;
  const health = Math.max(0, target.health - attackDamage);
  const attacked = {
    kind: EVENT_KINDS.attacked,
    actorId: turn.actor.id,
    targetId: target.id,
    damage: attackDamage,
    health,
  };
  return [attacked, ...defeatEvents(target.id, health)];
}

function rejectedAttack(turn: Turn, targetId: string, reason: RejectionReason): ArenaEvent {
  return { kind: EVENT_KINDS.attackRejected, actorId: turn.actor.id, targetId, reason };
}

type RejectionRule = readonly [
  applies: (actor: ActorState, target: ActorState) => boolean,
  reason: RejectionReason,
];

const REJECTION_RULES: readonly RejectionRule[] = [
  [(actor, target) => target.id === actor.id, REJECTION_REASONS.self],
  [(_actor, target) => !isActive(target), REJECTION_REASONS.defeated],
  [(actor, target) => target.team === actor.team, REJECTION_REASONS.ally],
  [
    (actor, target) => manhattanDistance(actor.position, target.position) !== 1,
    REJECTION_REASONS.notAdjacent,
  ],
];

function rejectionReason(actor: ActorState, target: ActorState): RejectionReason | undefined {
  return REJECTION_RULES.find(([applies]) => applies(actor, target))?.[1];
}

function defeatEvents(actorId: string, health: number): ArenaEvent[] {
  return health === 0 ? [{ kind: EVENT_KINDS.defeated, actorId }] : [];
}
