import { type ArenaEvent, EVENT_KINDS } from "../../contracts/event";
import { ACTOR_STATUSES, type ActorState, type ArenaState } from "../../contracts/state";

type ActorChange = { readonly actorId: string; readonly change: Partial<ActorState> };

export function applyEvents(state: ArenaState, events: readonly ArenaEvent[]): ArenaState {
  return events.reduce(applyEvent, state);
}

export function applyEvent(state: ArenaState, event: ArenaEvent): ArenaState {
  const actorChange = changeFor(event);
  return actorChange === undefined ? state : updateActor(state, actorChange);
}

type EventOf<Kind extends ArenaEvent["kind"]> = Extract<ArenaEvent, { kind: Kind }>;

type ActorChanges = {
  readonly [Kind in ArenaEvent["kind"]]?: (event: EventOf<Kind>) => ActorChange;
};

const ACTOR_CHANGES: ActorChanges = {
  [EVENT_KINDS.moved]: (event) => ({ actorId: event.actorId, change: { position: event.to } }),
  [EVENT_KINDS.trapTriggered]: (event) => ({
    actorId: event.actorId,
    change: { health: event.health },
  }),
  [EVENT_KINDS.attacked]: (event) => ({
    actorId: event.targetId,
    change: { health: event.health },
  }),
  [EVENT_KINDS.defeated]: (event) => ({
    actorId: event.actorId,
    change: { status: ACTOR_STATUSES.defeated },
  }),
  [EVENT_KINDS.faulted]: (event) => ({
    actorId: event.actorId,
    change: { status: ACTOR_STATUSES.faulted },
  }),
};

function changeFor(event: ArenaEvent): ActorChange | undefined {
  const change = ACTOR_CHANGES[event.kind] as ((event: ArenaEvent) => ActorChange) | undefined;
  return change?.(event);
}

function updateActor(state: ArenaState, actorChange: ActorChange): ArenaState {
  const actors = state.actors.map((actor) =>
    actor.id === actorChange.actorId ? { ...actor, ...actorChange.change } : actor,
  );
  return { ...state, actors };
}
