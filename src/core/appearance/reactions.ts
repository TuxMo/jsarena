import type { Direction } from "../contracts/action";
import { type ArenaEvent, EVENT_KINDS } from "../contracts/event";
import type { Coordinates } from "../contracts/state";
import type { TurnRecord } from "../contracts/turn";
import { EXPRESSION, type Expression } from "./catalog";

export const POSES = {
  step: "step",
  lunge: "lunge",
  hit: "hit",
  bump: "bump",
  collapse: "collapse",
  stunned: "stunned",
  victory: "victory",
  slump: "slump",
} as const;

export type Pose = (typeof POSES)[keyof typeof POSES];

export type Reaction = {
  readonly actorId: string;
  readonly expression?: Expression;
  readonly pose?: Pose;
  readonly facing?: Direction;
  readonly towardActorId?: string;
  readonly highlightCell?: Coordinates;
};

type EventOf<Kind extends ArenaEvent["kind"]> = Extract<ArenaEvent, { kind: Kind }>;

type ReactionTable = {
  readonly [Kind in ArenaEvent["kind"]]: (event: EventOf<Kind>) => Reaction[];
};

const REACTIONS: ReactionTable = {
  [EVENT_KINDS.attacked]: (event) => [
    {
      actorId: event.actorId,
      expression: EXPRESSION.focused,
      pose: POSES.lunge,
      towardActorId: event.targetId,
    },
    { actorId: event.targetId, pose: POSES.hit },
  ],
  [EVENT_KINDS.moved]: (event) => [
    {
      actorId: event.actorId,
      expression: EXPRESSION.neutral,
      pose: POSES.step,
      facing: event.direction,
    },
  ],
  [EVENT_KINDS.moveBlocked]: (event) => [
    {
      actorId: event.actorId,
      expression: EXPRESSION.confused,
      pose: POSES.bump,
      facing: event.direction,
      highlightCell: event.cell,
    },
  ],
  [EVENT_KINDS.attackRejected]: (event) => [
    { actorId: event.actorId, expression: EXPRESSION.confused, towardActorId: event.targetId },
  ],
  [EVENT_KINDS.actionInvalid]: (event) => [
    { actorId: event.actorId, expression: EXPRESSION.confused },
  ],
  [EVENT_KINDS.faulted]: (event) => [
    { actorId: event.actorId, expression: EXPRESSION.stunned, pose: POSES.stunned },
  ],
  [EVENT_KINDS.trapTriggered]: (event) => [
    { actorId: event.actorId, pose: POSES.hit, highlightCell: event.cell },
  ],
  [EVENT_KINDS.defeated]: (event) => [{ actorId: event.actorId, pose: POSES.collapse }],
  [EVENT_KINDS.waited]: (event) => [{ actorId: event.actorId, expression: EXPRESSION.neutral }],
};

export function reactionsFor(turn: TurnRecord): Reaction[] {
  return turn.events.flatMap((event) =>
    (REACTIONS[event.kind] as (event: ArenaEvent) => Reaction[])(event),
  );
}

export function outcomeReactions(
  actorIds: readonly string[],
  winnerId: string | undefined,
): Reaction[] {
  return actorIds.map((actorId) =>
    actorId === winnerId
      ? { actorId, expression: EXPRESSION.joyful, pose: POSES.victory }
      : { actorId, expression: EXPRESSION.neutral, pose: POSES.slump },
  );
}
