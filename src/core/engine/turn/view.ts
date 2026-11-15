import type { ActorState, ArenaState } from "../../contracts/state";
import type { PlayerView, ViewActor, ViewEnemy } from "../../contracts/view";
import { Board } from "../space/board";
import { Position } from "../space/position";
import { Roster } from "./roster";
export class Perspective {
  private constructor(
    private readonly state: ArenaState,
    private readonly self: ActorState,
  ) {}
  static of(state: ArenaState, actorId: string): Perspective {
    return new Perspective(state, new Roster(state.actors).require(actorId));
  }
  view(): PlayerView {
    const board = new Board(this.state.board);
    const map = { width: board.width(), height: board.height(), cells: board.cells() };
    return { turn: this.state.round, self: this.viewOf(this.self), map, enemies: this.enemies() };
  }
  private enemies(): ViewEnemy[] {
    const here = Position.of(this.self.position);
    const active = new Roster(this.state.actors).active();
    const rivals = active.filter((actor) => actor.team !== this.self.team);
    const ordered = rivals.sort((first, second) => this.compareIds(first.id, second.id));
    return ordered.map((actor) => ({
      ...this.viewOf(actor),
      distance: here.distanceTo(Position.of(actor.position)),
    }));
  }
  private viewOf(actor: ActorState): ViewActor {
    const { id, position, health } = actor;
    return { id, x: position.x, y: position.y, health };
  }
  private compareIds(first: string, second: string): number {
    return Number(first > second) - Number(first < second);
  }
}
