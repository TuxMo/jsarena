import {
  type ActorState,
  ActorStatus,
  type ArenaState,
  type BoardLayout,
  CellKind,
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
export type ArenaPlan = {
  readonly board: BoardLayout;
  readonly placements: readonly ActorPlacement[];
  readonly rules: RuleSettings;
  readonly seed: number;
};
export class ArenaRules {
  static readonly DEFAULT = new ArenaRules({
    startingHealth: 10,
    attackDamage: 2,
    trapDamage: 1,
    roundCap: 100,
  });
  private constructor(private readonly rules: RuleSettings) {}
  settings(): RuleSettings {
    return this.rules;
  }
  roundCap(): number {
    return this.rules.roundCap;
  }
  withRoundCap(roundCap: number): RuleSettings {
    return { ...this.rules, roundCap };
  }
}
class SetupChecks {
  constructor(private readonly plan: ArenaPlan) {}
  verify(): void {
    this.checkBoard();
    this.checkPlacements();
    this.checkOpenCells();
    this.checkHealth();
  }
  private checkBoard(): void {
    const { rows } = this.plan.board;
    const width = rows[0]?.length;
    if (rows.some((row) => row.length !== width)) {
      throw new RangeError("Every board row needs the same width");
    }
  }
  private checkPlacements(): void {
    const { placements } = this.plan;
    const ids = new Set(placements.map((placement) => placement.id));
    const cells = new Set(placements.map(({ position }) => `${position.x},${position.y}`));
    if (ids.size !== placements.length || cells.size !== placements.length) {
      throw new RangeError("Every actor needs its own ID and its own cell");
    }
  }
  private checkOpenCells(): void {
    const board = new Board(this.plan.board);
    const { placements } = this.plan;
    const blocked = placements.find((placement) => this.isBlocked(board, placement.position));
    if (blocked !== undefined) {
      throw new RangeError(`${blocked.id} must start on an open cell`);
    }
  }
  private isBlocked(board: Board, position: Coordinates): boolean {
    const cell = board.cellAt(position);
    return cell === undefined || cell === CellKind.WALL.name;
  }
  private checkHealth(): void {
    const { placements, rules } = this.plan;
    const fallen = placements.find((placement) => (placement.health ?? rules.startingHealth) <= 0);
    if (fallen !== undefined) {
      throw new RangeError(`${fallen.id} must start with some health`);
    }
  }
}
export class ArenaSetup {
  constructor(private readonly plan: ArenaPlan) {}
  create(): ArenaState {
    new SetupChecks(this.plan).verify();
    const { board, placements, rules, seed } = this.plan;
    const actors = placements.map((placement) => this.placed(placement));
    const order = new SeededRandom(seed).shuffle(this.sortedIds(actors));
    return { round: 0, board, actors, order, rules };
  }
  private placed(placement: ActorPlacement): ActorState {
    const { startingHealth } = this.plan.rules;
    const { id, team, position, health = startingHealth } = placement;
    return { id, team, position, health, status: ActorStatus.ACTIVE.name };
  }
  private sortedIds(actors: readonly ActorState[]): string[] {
    const ids = actors.map((actor) => actor.id);
    return ids.sort();
  }
}
