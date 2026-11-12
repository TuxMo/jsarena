export const DIRECTIONS = ["north", "east", "south", "west"] as const;

export type Direction = (typeof DIRECTIONS)[number];

export const ACTION_TYPES = {
  move: "move",
  attack: "attack",
  wait: "wait",
} as const;

export type MoveAction = { readonly type: typeof ACTION_TYPES.move; readonly direction: Direction };

export type AttackAction = { readonly type: typeof ACTION_TYPES.attack; readonly target: string };

export type WaitAction = { readonly type: typeof ACTION_TYPES.wait };

export type Action = MoveAction | AttackAction | WaitAction;

export const WAIT: WaitAction = { type: ACTION_TYPES.wait };
