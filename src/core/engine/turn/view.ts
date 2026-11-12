import type { ActorState, ArenaState } from "../../contracts/state";
import type { PlayerView, ViewActor, ViewEnemy } from "../../contracts/view";
import { Board } from "../space/board";
import { manhattanDistance } from "../space/position";
import { activeActors, requireActor } from "./roster";

export function buildView(state: ArenaState, actorId: string): PlayerView {
  const self = requireActor(state, actorId);
  const board = new Board(state.board);
  const map = { width: board.width(), height: board.height(), cells: board.cells() };
  return { turn: state.round, self: viewActor(self), map, enemies: viewEnemies(state, self) };
}

function viewEnemies(state: ArenaState, self: ActorState): ViewEnemy[] {
  return activeActors(state)
    .filter((actor) => actor.team !== self.team)
    .sort((first, second) => compareIds(first.id, second.id))
    .map((actor) => ({
      ...viewActor(actor),
      distance: manhattanDistance(self.position, actor.position),
    }));
}

function viewActor(actor: ActorState): ViewActor {
  return { id: actor.id, x: actor.position.x, y: actor.position.y, health: actor.health };
}

function compareIds(first: string, second: string): number {
  return Number(first > second) - Number(first < second);
}
