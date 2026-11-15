export class CellKind<Name extends string = string> {
  static readonly FLOOR = new CellKind("floor", ".");
  static readonly WALL = new CellKind("wall", "#");
  static readonly TRAP = new CellKind("trap", "^");
  static readonly EXIT = new CellKind("exit", "E");

  private constructor(
    readonly name: Name,
    readonly symbol: string,
  ) {}

  equals(other: CellKind): boolean {
    return this.name === other.name;
  }
}

export type CellKindName =
  | typeof CellKind.FLOOR.name
  | typeof CellKind.WALL.name
  | typeof CellKind.TRAP.name
  | typeof CellKind.EXIT.name;

export class CellKinds {
  static readonly ALL = new CellKinds([
    CellKind.FLOOR,
    CellKind.WALL,
    CellKind.TRAP,
    CellKind.EXIT,
  ]);
  private constructor(private readonly members: readonly CellKind<CellKindName>[]) {}
  nameOf(symbol: string): CellKindName | undefined {
    const [match] = this.members.filter((member) => member.symbol === symbol);
    return match?.name;
  }
}
export type Coordinates = { readonly x: number; readonly y: number };
export type BoardLayout = { readonly rows: readonly string[] };

export class ActorStatus<Name extends string = string> {
  static readonly ACTIVE = new ActorStatus("active");
  static readonly DEFEATED = new ActorStatus("defeated");
  static readonly FAULTED = new ActorStatus("faulted");

  private constructor(readonly name: Name) {}

  equals(other: ActorStatus): boolean {
    return this.name === other.name;
  }
}

export type ActorStatusName =
  | typeof ActorStatus.ACTIVE.name
  | typeof ActorStatus.DEFEATED.name
  | typeof ActorStatus.FAULTED.name;

export class ActorStatuses {
  static readonly ALL = new ActorStatuses([
    ActorStatus.ACTIVE,
    ActorStatus.DEFEATED,
    ActorStatus.FAULTED,
  ]);

  private constructor(private readonly members: readonly ActorStatus<ActorStatusName>[]) {}

  names(): ActorStatusName[] {
    return this.members.map((member) => member.name);
  }
}

export type ActorState = {
  readonly id: string;
  readonly team: string;
  readonly position: Coordinates;
  readonly health: number;
  readonly status: ActorStatusName;
};
export type RuleSettings = {
  readonly startingHealth: number;
  readonly attackDamage: number;
  readonly trapDamage: number;
  readonly roundCap: number;
};
export type ArenaState = {
  readonly round: number;
  readonly board: BoardLayout;
  readonly actors: readonly ActorState[];
  readonly order: readonly string[];
  readonly rules: RuleSettings;
};
