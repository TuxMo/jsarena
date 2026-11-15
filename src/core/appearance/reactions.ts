import type { DirectionName } from "../contracts/action";
import {
  type ActionInvalidEvent,
  type ArenaEvent,
  type AttackedEvent,
  type AttackRejectedEvent,
  type DefeatedEvent,
  EventKind,
  type EventKindName,
  type FaultedEvent,
  type MoveBlockedEvent,
  type MovedEvent,
  type TrapTriggeredEvent,
  type WaitedEvent,
} from "../contracts/event";
import type { Coordinates } from "../contracts/state";
import type { TurnRecord } from "../contracts/turn";
import { Expression, type ExpressionName } from "./expression";
export class Pose<Name extends string = string> {
  static readonly STEP = new Pose("step");
  static readonly LUNGE = new Pose("lunge");
  static readonly HIT = new Pose("hit");
  static readonly BUMP = new Pose("bump");
  static readonly COLLAPSE = new Pose("collapse");
  static readonly STUNNED = new Pose("stunned");
  static readonly VICTORY = new Pose("victory");
  static readonly SLUMP = new Pose("slump");
  private constructor(readonly name: Name) {}
  equals(other: Pose): boolean {
    return this.name === other.name;
  }
}
export type PoseName =
  | typeof Pose.STEP.name
  | typeof Pose.LUNGE.name
  | typeof Pose.HIT.name
  | typeof Pose.BUMP.name
  | typeof Pose.COLLAPSE.name
  | typeof Pose.STUNNED.name
  | typeof Pose.VICTORY.name
  | typeof Pose.SLUMP.name;
export type Reaction = {
  readonly actorId: string;
  readonly expression?: ExpressionName;
  readonly pose?: PoseName;
  readonly facing?: DirectionName;
  readonly towardActorId?: string;
  readonly highlightCell?: Coordinates;
};
interface ReactionRule {
  readonly kind: EventKindName;
  react(event: ArenaEvent): Reaction[];
}
class AttackedReaction implements ReactionRule {
  readonly kind = EventKind.ATTACKED.name;
  react(event: AttackedEvent): Reaction[] {
    return [
      {
        actorId: event.actorId,
        expression: Expression.FOCUSED.name,
        pose: Pose.LUNGE.name,
        towardActorId: event.targetId,
      },
      { actorId: event.targetId, pose: Pose.HIT.name },
    ];
  }
}
class MovedReaction implements ReactionRule {
  readonly kind = EventKind.MOVED.name;
  react(event: MovedEvent): Reaction[] {
    return [
      {
        actorId: event.actorId,
        expression: Expression.NEUTRAL.name,
        pose: Pose.STEP.name,
        facing: event.direction,
      },
    ];
  }
}
class MoveBlockedReaction implements ReactionRule {
  readonly kind = EventKind.MOVE_BLOCKED.name;
  react(event: MoveBlockedEvent): Reaction[] {
    return [
      {
        actorId: event.actorId,
        expression: Expression.CONFUSED.name,
        pose: Pose.BUMP.name,
        facing: event.direction,
        highlightCell: event.cell,
      },
    ];
  }
}
class AttackRejectedReaction implements ReactionRule {
  readonly kind = EventKind.ATTACK_REJECTED.name;
  react(event: AttackRejectedEvent): Reaction[] {
    return [
      {
        actorId: event.actorId,
        expression: Expression.CONFUSED.name,
        towardActorId: event.targetId,
      },
    ];
  }
}
class ActionInvalidReaction implements ReactionRule {
  readonly kind = EventKind.ACTION_INVALID.name;
  react(event: ActionInvalidEvent): Reaction[] {
    return [{ actorId: event.actorId, expression: Expression.CONFUSED.name }];
  }
}
class FaultedReaction implements ReactionRule {
  readonly kind = EventKind.FAULTED.name;
  react(event: FaultedEvent): Reaction[] {
    return [
      { actorId: event.actorId, expression: Expression.STUNNED.name, pose: Pose.STUNNED.name },
    ];
  }
}
class TrapTriggeredReaction implements ReactionRule {
  readonly kind = EventKind.TRAP_TRIGGERED.name;
  react(event: TrapTriggeredEvent): Reaction[] {
    return [{ actorId: event.actorId, pose: Pose.HIT.name, highlightCell: event.cell }];
  }
}
class DefeatedReaction implements ReactionRule {
  readonly kind = EventKind.DEFEATED.name;
  react(event: DefeatedEvent): Reaction[] {
    return [{ actorId: event.actorId, pose: Pose.COLLAPSE.name }];
  }
}
class WaitedReaction implements ReactionRule {
  readonly kind = EventKind.WAITED.name;
  react(event: WaitedEvent): Reaction[] {
    return [{ actorId: event.actorId, expression: Expression.NEUTRAL.name }];
  }
}
export class Reactions {
  static readonly ALL = new Reactions([
    new AttackedReaction(),
    new MovedReaction(),
    new MoveBlockedReaction(),
    new AttackRejectedReaction(),
    new ActionInvalidReaction(),
    new FaultedReaction(),
    new TrapTriggeredReaction(),
    new DefeatedReaction(),
    new WaitedReaction(),
  ]);
  private constructor(private readonly rules: readonly ReactionRule[]) {}
  forTurn(turn: TurnRecord): Reaction[] {
    const { events } = turn;
    return events.flatMap((event) => this.forEvent(event));
  }
  forOutcome(actorIds: readonly string[], winnerId: string | undefined): Reaction[] {
    return actorIds.map((actorId) =>
      actorId === winnerId
        ? { actorId, expression: Expression.JOYFUL.name, pose: Pose.VICTORY.name }
        : { actorId, expression: Expression.NEUTRAL.name, pose: Pose.SLUMP.name },
    );
  }
  private forEvent(event: ArenaEvent): Reaction[] {
    const matching = this.rules.filter((rule) => rule.kind === event.kind);
    return matching.flatMap((rule) => rule.react(event));
  }
}
