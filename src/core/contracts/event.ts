import type { DirectionName } from "./action";
import type { Diagnostic } from "./decision";
import type { Coordinates } from "./state";

export class EventKind<Name extends string = string> {
  static readonly MOVED = new EventKind("moved");
  static readonly MOVE_BLOCKED = new EventKind("move-blocked");
  static readonly TRAP_TRIGGERED = new EventKind("trap-triggered");
  static readonly ATTACKED = new EventKind("attacked");
  static readonly ATTACK_REJECTED = new EventKind("attack-rejected");
  static readonly DEFEATED = new EventKind("defeated");
  static readonly WAITED = new EventKind("waited");
  static readonly ACTION_INVALID = new EventKind("action-invalid");
  static readonly FAULTED = new EventKind("faulted");

  private constructor(readonly name: Name) {}

  equals(other: EventKind): boolean {
    return this.name === other.name;
  }
}

export type EventKindName =
  | typeof EventKind.MOVED.name
  | typeof EventKind.MOVE_BLOCKED.name
  | typeof EventKind.TRAP_TRIGGERED.name
  | typeof EventKind.ATTACKED.name
  | typeof EventKind.ATTACK_REJECTED.name
  | typeof EventKind.DEFEATED.name
  | typeof EventKind.WAITED.name
  | typeof EventKind.ACTION_INVALID.name
  | typeof EventKind.FAULTED.name;

export class BlockReason<Name extends string = string> {
  static readonly EDGE = new BlockReason("edge");
  static readonly WALL = new BlockReason("wall");
  static readonly OCCUPIED = new BlockReason("occupied");

  private constructor(readonly name: Name) {}

  equals(other: BlockReason): boolean {
    return this.name === other.name;
  }
}

export type BlockReasonName =
  | typeof BlockReason.EDGE.name
  | typeof BlockReason.WALL.name
  | typeof BlockReason.OCCUPIED.name;

export class RejectionReason<Name extends string = string> {
  static readonly UNKNOWN = new RejectionReason("unknown");
  static readonly SELF = new RejectionReason("self");
  static readonly DEFEATED = new RejectionReason("defeated");
  static readonly NOT_ADJACENT = new RejectionReason("not-adjacent");
  static readonly ALLY = new RejectionReason("ally");

  private constructor(readonly name: Name) {}

  equals(other: RejectionReason): boolean {
    return this.name === other.name;
  }
}

export type RejectionReasonName =
  | typeof RejectionReason.UNKNOWN.name
  | typeof RejectionReason.SELF.name
  | typeof RejectionReason.DEFEATED.name
  | typeof RejectionReason.NOT_ADJACENT.name
  | typeof RejectionReason.ALLY.name;

type ActorEvent = { readonly actorId: string };

export type MovedEvent = ActorEvent & {
  readonly kind: typeof EventKind.MOVED.name;
  readonly direction: DirectionName;
  readonly from: Coordinates;
  readonly to: Coordinates;
};

export type MoveBlockedEvent = ActorEvent & {
  readonly kind: typeof EventKind.MOVE_BLOCKED.name;
  readonly direction: DirectionName;
  readonly cell: Coordinates;
  readonly reason: BlockReasonName;
};

export type TrapTriggeredEvent = ActorEvent & {
  readonly kind: typeof EventKind.TRAP_TRIGGERED.name;
  readonly cell: Coordinates;
  readonly damage: number;
  readonly health: number;
};

export type AttackedEvent = ActorEvent & {
  readonly kind: typeof EventKind.ATTACKED.name;
  readonly targetId: string;
  readonly damage: number;
  readonly health: number;
};

export type AttackRejectedEvent = ActorEvent & {
  readonly kind: typeof EventKind.ATTACK_REJECTED.name;
  readonly targetId: string;
  readonly reason: RejectionReasonName;
};

export type DefeatedEvent = ActorEvent & { readonly kind: typeof EventKind.DEFEATED.name };

export type WaitedEvent = ActorEvent & { readonly kind: typeof EventKind.WAITED.name };

export type ActionInvalidEvent = ActorEvent & {
  readonly kind: typeof EventKind.ACTION_INVALID.name;
  readonly diagnostic: Diagnostic;
};

export type FaultedEvent = ActorEvent & {
  readonly kind: typeof EventKind.FAULTED.name;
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
