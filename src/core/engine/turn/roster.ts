import { type ActorState, ActorStatus, type Coordinates } from "../../contracts/state";
import { Position } from "../space/position";
export class Roster {
  constructor(private readonly actors: readonly ActorState[]) {}
  find(actorId: string): ActorState | undefined {
    return this.actors.find((actor) => actor.id === actorId);
  }
  require(actorId: string): ActorState {
    const actor = this.find(actorId);
    if (actor === undefined) {
      throw new RangeError(`Unknown actor "${actorId}"`);
    }
    return actor;
  }
  isActive(actorId: string): boolean {
    return this.find(actorId)?.status === ActorStatus.ACTIVE.name;
  }
  active(): ActorState[] {
    return this.actors.filter((actor) => actor.status === ActorStatus.ACTIVE.name);
  }
  occupantAt(position: Coordinates): ActorState | undefined {
    const cell = Position.of(position);
    return this.active().find((actor) => Position.of(actor.position).equals(cell));
  }
}
