import type { DirectionName } from "../../contracts/action";
import {
  type ArenaEvent,
  BlockReason,
  type BlockReasonName,
  EventKind,
  RejectionReason,
  type RejectionReasonName,
} from "../../contracts/event";
import {
  type ActorState,
  type ArenaState,
  CellKind,
  type CellKindName,
  type Coordinates,
} from "../../contracts/state";
import { Board } from "../space/board";
import { Position } from "../space/position";
import { AttackRejections } from "./attack-rejections";
import { Roster } from "./roster";

class Casualty {
  constructor(
    private readonly actorId: string,
    private readonly health: number,
  ) {}
  events(): ArenaEvent[] {
    return this.health === 0 ? [{ kind: EventKind.DEFEATED.name, actorId: this.actorId }] : [];
  }
}
class TrapRule {
  constructor(
    private readonly state: ArenaState,
    private readonly actor: ActorState,
  ) {}
  events(destination: Coordinates): ArenaEvent[] {
    const cell = new Board(this.state.board).cellAt(destination);
    return cell === CellKind.TRAP.name ? this.triggered(destination) : [];
  }
  private triggered(destination: Coordinates): ArenaEvent[] {
    const { trapDamage } = this.state.rules;
    const health = Math.max(0, this.actor.health - trapDamage);
    const triggered = {
      kind: EventKind.TRAP_TRIGGERED.name,
      actorId: this.actor.id,
      cell: destination,
      damage: trapDamage,
      health,
    };
    return [triggered, ...new Casualty(this.actor.id, health).events()];
  }
}
export class MoveRule {
  constructor(
    private readonly state: ArenaState,
    private readonly actor: ActorState,
  ) {}
  resolve(direction: DirectionName): ArenaEvent[] {
    const ahead = Position.of(this.actor.position).stepped(direction);
    const destination = ahead.coordinates();
    const reason = this.blockReason(destination);
    return reason === undefined
      ? this.movedEvents(direction, destination)
      : [this.blockedEvent(direction, destination, reason)];
  }
  private blockReason(destination: Coordinates): BlockReasonName | undefined {
    const cell = new Board(this.state.board).cellAt(destination);
    return this.terrainBlock(cell) ?? this.occupiedBlock(destination);
  }
  private terrainBlock(cell: CellKindName | undefined): BlockReasonName | undefined {
    if (cell === undefined) {
      return BlockReason.EDGE.name;
    }
    return cell === CellKind.WALL.name ? BlockReason.WALL.name : undefined;
  }
  private occupiedBlock(destination: Coordinates): BlockReasonName | undefined {
    const occupant = new Roster(this.state.actors).occupantAt(destination);
    return occupant === undefined ? undefined : BlockReason.OCCUPIED.name;
  }
  private blockedEvent(
    direction: DirectionName,
    cell: Coordinates,
    reason: BlockReasonName,
  ): ArenaEvent {
    return { kind: EventKind.MOVE_BLOCKED.name, actorId: this.actor.id, direction, cell, reason };
  }
  private movedEvents(direction: DirectionName, destination: Coordinates): ArenaEvent[] {
    const { id, position } = this.actor;
    const moved = {
      kind: EventKind.MOVED.name,
      actorId: id,
      direction,
      from: position,
      to: destination,
    };
    return [moved, ...new TrapRule(this.state, this.actor).events(destination)];
  }
}
export class AttackRule {
  constructor(
    private readonly state: ArenaState,
    private readonly actor: ActorState,
  ) {}
  resolve(targetId: string): ArenaEvent[] {
    const target = new Roster(this.state.actors).find(targetId);
    if (target === undefined) {
      return [this.rejectedEvent(targetId, RejectionReason.UNKNOWN.name)];
    }
    const reason = AttackRejections.ORDERED.reasonFor(this.actor, target);
    return reason === undefined
      ? this.landedEvents(target)
      : [this.rejectedEvent(targetId, reason)];
  }
  private landedEvents(target: ActorState): ArenaEvent[] {
    const { attackDamage } = this.state.rules;
    const health = Math.max(0, target.health - attackDamage);
    const attacked = {
      kind: EventKind.ATTACKED.name,
      actorId: this.actor.id,
      targetId: target.id,
      damage: attackDamage,
      health,
    };
    return [attacked, ...new Casualty(target.id, health).events()];
  }
  private rejectedEvent(targetId: string, reason: RejectionReasonName): ArenaEvent {
    return { kind: EventKind.ATTACK_REJECTED.name, actorId: this.actor.id, targetId, reason };
  }
}
