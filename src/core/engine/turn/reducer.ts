import { type ArenaEvent, EventKind } from "../../contracts/event";
import {
  type ActorState,
  ActorStatus,
  type ActorStatusName,
  type ArenaState,
} from "../../contracts/state";

type ActorChange = { readonly actorId: string; readonly change: Partial<ActorState> };
interface ActorEffect {
  changeFor(event: ArenaEvent): ActorChange | undefined;
}
class MovedEffect implements ActorEffect {
  changeFor(event: ArenaEvent): ActorChange | undefined {
    const moved = event.kind === EventKind.MOVED.name;
    return moved ? { actorId: event.actorId, change: { position: event.to } } : undefined;
  }
}
class TrapEffect implements ActorEffect {
  changeFor(event: ArenaEvent): ActorChange | undefined {
    const sprung = event.kind === EventKind.TRAP_TRIGGERED.name;
    return sprung ? { actorId: event.actorId, change: { health: event.health } } : undefined;
  }
}
class AttackedEffect implements ActorEffect {
  changeFor(event: ArenaEvent): ActorChange | undefined {
    const attacked = event.kind === EventKind.ATTACKED.name;
    return attacked ? { actorId: event.targetId, change: { health: event.health } } : undefined;
  }
}
class StatusEffect implements ActorEffect {
  constructor(
    private readonly kind: EventKind,
    private readonly status: ActorStatus<ActorStatusName>,
  ) {}
  changeFor(event: ArenaEvent): ActorChange | undefined {
    const matches = event.kind === this.kind.name;
    return matches ? { actorId: event.actorId, change: { status: this.status.name } } : undefined;
  }
}
class ActorEffects {
  static readonly ALL = new ActorEffects([
    new MovedEffect(),
    new TrapEffect(),
    new AttackedEffect(),
    new StatusEffect(EventKind.DEFEATED, ActorStatus.DEFEATED),
    new StatusEffect(EventKind.FAULTED, ActorStatus.FAULTED),
  ]);
  private constructor(private readonly members: readonly ActorEffect[]) {}
  changeFor(event: ArenaEvent): ActorChange | undefined {
    const changes = this.members.map((member) => member.changeFor(event));
    return changes.find((change) => change !== undefined);
  }
}
export class ArenaReducer {
  constructor(private readonly state: ArenaState) {}
  apply(event: ArenaEvent): ArenaState {
    const actorChange = ActorEffects.ALL.changeFor(event);
    return actorChange === undefined ? this.state : this.updated(actorChange);
  }
  applyAll(events: readonly ArenaEvent[]): ArenaState {
    return events.reduce((state, event) => new ArenaReducer(state).apply(event), this.state);
  }
  private updated(actorChange: ActorChange): ArenaState {
    const { actors } = this.state;
    const changed = actors.map((actor) =>
      actor.id === actorChange.actorId ? { ...actor, ...actorChange.change } : actor,
    );
    return { ...this.state, actors: changed };
  }
}
