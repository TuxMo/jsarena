import type { Coordinates } from "./state";
export class Direction<Name extends string = string> {
  static readonly NORTH = new Direction("north", { x: 0, y: -1 });
  static readonly EAST = new Direction("east", { x: 1, y: 0 });
  static readonly SOUTH = new Direction("south", { x: 0, y: 1 });
  static readonly WEST = new Direction("west", { x: -1, y: 0 });

  private constructor(
    readonly name: Name,
    readonly offset: Coordinates,
  ) {}

  equals(other: Direction): boolean {
    return this.name === other.name;
  }
}

export type DirectionName =
  | typeof Direction.NORTH.name
  | typeof Direction.EAST.name
  | typeof Direction.SOUTH.name
  | typeof Direction.WEST.name;

export class Directions {
  static readonly ALL = new Directions([
    Direction.NORTH,
    Direction.EAST,
    Direction.SOUTH,
    Direction.WEST,
  ]);

  private constructor(private readonly members: readonly Direction<DirectionName>[]) {}

  names(): DirectionName[] {
    return this.members.map((direction) => direction.name);
  }

  offsetOf(name: DirectionName): Coordinates {
    const [match] = this.members.filter((member) => member.name === name);
    return (match as Direction<DirectionName>).offset;
  }
  contains(candidate: unknown): candidate is DirectionName {
    return this.names().some((name) => name === candidate);
  }
}

export class ActionType<Name extends string = string> {
  static readonly MOVE = new ActionType("move");
  static readonly ATTACK = new ActionType("attack");
  static readonly WAIT = new ActionType("wait");

  private constructor(readonly name: Name) {}

  equals(other: ActionType): boolean {
    return this.name === other.name;
  }
}

export type MoveAction = {
  readonly type: typeof ActionType.MOVE.name;
  readonly direction: DirectionName;
};
export type AttackAction = {
  readonly type: typeof ActionType.ATTACK.name;
  readonly target: string;
};
export type WaitAction = { readonly type: typeof ActionType.WAIT.name };
export type Action = MoveAction | AttackAction | WaitAction;
