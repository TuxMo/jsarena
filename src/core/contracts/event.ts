import type { Direction } from "./action";
import type { Diagnostic } from "./decision";
import type { Coordinates } from "./state";

export const EVENT_KINDS = {
  moved: "moved",
  moveBlocked: "move-blocked",
  trapTriggered: "trap-triggered",
  attacked: "attacked",
  attackRejected: "attack-rejected",
  defeated: "defeated",
  waited: "waited",
  actionInvalid: "action-invalid",
  faulted: "faulted",
} as const;

export const BLOCK_REASONS = {
  edge: "edge",
  wall: "wall",
  occupied: "occupied",
} as const;

export type BlockReason = (typeof BLOCK_REASONS)[keyof typeof BLOCK_REASONS];

export const REJECTION_REASONS = {
  unknown: "unknown",
  self: "self",
  defeated: "defeated",
  notAdjacent: "not-adjacent",
  ally: "ally",
} as const;

export type RejectionReason = (typeof REJECTION_REASONS)[keyof typeof REJECTION_REASONS];

type ActorEvent = { readonly actorId: string };

export type MovedEvent = ActorEvent & {
  readonly kind: typeof EVENT_KINDS.moved;
  readonly direction: Direction;
  readonly from: Coordinates;
  readonly to: Coordinates;
};

export type MoveBlockedEvent = ActorEvent & {
  readonly kind: typeof EVENT_KINDS.moveBlocked;
  readonly direction: Direction;
  readonly cell: Coordinates;
  readonly reason: BlockReason;
};

export type TrapTriggeredEvent = ActorEvent & {
  readonly kind: typeof EVENT_KINDS.trapTriggered;
  readonly cell: Coordinates;
  readonly damage: number;
  readonly health: number;
};

export type AttackedEvent = ActorEvent & {
  readonly kind: typeof EVENT_KINDS.attacked;
  readonly targetId: string;
  readonly damage: number;
  readonly health: number;
};

export type AttackRejectedEvent = ActorEvent & {
  readonly kind: typeof EVENT_KINDS.attackRejected;
  readonly targetId: string;
  readonly reason: RejectionReason;
};

export type DefeatedEvent = ActorEvent & { readonly kind: typeof EVENT_KINDS.defeated };

export type WaitedEvent = ActorEvent & { readonly kind: typeof EVENT_KINDS.waited };

export type ActionInvalidEvent = ActorEvent & {
  readonly kind: typeof EVENT_KINDS.actionInvalid;
  readonly diagnostic: Diagnostic;
};

export type FaultedEvent = ActorEvent & {
  readonly kind: typeof EVENT_KINDS.faulted;
  readonly diagnostic: Diagnostic;
};

export type ArenaEvent =
  | MovedEvent
  | MoveBlockedEvent
  | TrapTriggeredEvent
  | AttackedEvent
  | AttackRejectedEvent
  | DefeatedEvent
  | WaitedEvent
  | ActionInvalidEvent
  | FaultedEvent;
