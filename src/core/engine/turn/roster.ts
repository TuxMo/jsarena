import {
  ACTOR_STATUSES,
  type ActorState,
  type ArenaState,
  type Coordinates,
} from "../../contracts/state";
import { samePosition } from "../space/position";

export function findActor(state: ArenaState, actorId: string): ActorState | undefined {
  return state.actors.find((actor) => actor.id === actorId);
}

export function requireActor(state: ArenaState, actorId: string): ActorState {
  const actor = findActor(state, actorId);
  if (actor === undefined) {
    throw new RangeError(`Unknown actor "${actorId}"`);
  }
  return actor;
}

export function isActive(actor: ActorState | undefined): boolean {
  return actor?.status === ACTOR_STATUSES.active;
}

export function activeActors(state: ArenaState): ActorState[] {
  return state.actors.filter((actor) => isActive(actor));
}

export function activeOccupant(state: ArenaState, position: Coordinates): ActorState | undefined {
  return activeActors(state).find((actor) => samePosition(actor.position, position));
}
