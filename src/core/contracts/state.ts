export const CELL_SYMBOLS = {
  floor: ".",
  wall: "#",
  trap: "^",
  exit: "E",
} as const;

export const CELL_KINDS = {
  floor: "floor",
  wall: "wall",
  trap: "trap",
  exit: "exit",
} as const;

export type CellKind = (typeof CELL_KINDS)[keyof typeof CELL_KINDS];

export type Coordinates = { readonly x: number; readonly y: number };

export type BoardLayout = { readonly rows: readonly string[] };

export const ACTOR_STATUSES = {
  active: "active",
  defeated: "defeated",
  faulted: "faulted",
} as const;

export type ActorStatus = (typeof ACTOR_STATUSES)[keyof typeof ACTOR_STATUSES];

export type ActorState = {
  readonly id: string;
  readonly team: string;
  readonly position: Coordinates;
  readonly health: number;
  readonly status: ActorStatus;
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
