import {
  ACTOR_STATUSES,
  type ActorState,
  type ArenaState,
  type BoardLayout,
  CELL_KINDS,
  type Coordinates,
  type RuleSettings,
} from "../../contracts/state";
import { SeededRandom } from "../../random/seeded-random";
import { Board } from "../space/board";

export type ActorPlacement = {
  readonly id: string;
  readonly team: string;
  readonly position: Coordinates;
  readonly health?: number;
};

export type ArenaSetup = {
  readonly board: BoardLayout;
  readonly placements: readonly ActorPlacement[];
  readonly rules: RuleSettings;
  readonly seed: number;
};

export const DEFAULT_RULES: RuleSettings = {
  startingHealth: 10,
  attackDamage: 2,
  trapDamage: 1,
  roundCap: 100,
};

export function createArena(setup: ArenaSetup): ArenaState {
  checkSetup(setup);
  const actors = setup.placements.map((placement) => placeActor(placement, setup.rules));
  const ids = actors.map((actor) => actor.id).sort();
  const order = new SeededRandom(setup.seed).shuffle(ids);
  return { round: 0, board: setup.board, actors, order, rules: setup.rules };
}

function checkSetup(setup: ArenaSetup): void {
  checkBoard(setup.board);
  checkPlacements(setup);
  checkHealth(setup);
}

function checkBoard({ rows }: BoardLayout): void {
  const width = rows[0]?.length;
  if (rows.some((row) => row.length !== width)) {
    throw new RangeError("Every board row needs the same width");
  }
}

function checkHealth({ placements, rules }: ArenaSetup): void {
  const fallen = placements.find((placement) => (placement.health ?? rules.startingHealth) <= 0);
  if (fallen !== undefined) {
    throw new RangeError(`${fallen.id} must start with some health`);
  }
}

function placeActor(placement: ActorPlacement, rules: RuleSettings): ActorState {
  const health = placement.health ?? rules.startingHealth;
  const { id, team, position } = placement;
  return { id, team, position, health, status: ACTOR_STATUSES.active };
}

function checkPlacements({ board, placements }: ArenaSetup): void {
  const ids = new Set(placements.map((placement) => placement.id));
  const cells = new Set(placements.map(({ position }) => `${position.x},${position.y}`));
  if (ids.size !== placements.length || cells.size !== placements.length) {
    throw new RangeError("Every actor needs its own ID and its own cell");
  }
  checkOpenCells(new Board(board), placements);
}

function checkOpenCells(board: Board, placements: readonly ActorPlacement[]): void {
  const blocked = placements.find((placement) => {
    const cell = board.cellAt(placement.position);
    return cell === undefined || cell === CELL_KINDS.wall;
  });
  if (blocked !== undefined) {
    throw new RangeError(`${blocked.id} must start on an open cell`);
  }
}
