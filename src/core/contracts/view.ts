import type { CellKindName } from "./state";

export type ViewActor = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly health: number;
};

export type ViewEnemy = ViewActor & { readonly distance: number };

export type PlayerView = {
  readonly turn: number;
  readonly self: ViewActor;
  readonly map: {
    readonly width: number;
    readonly height: number;
    readonly cells: readonly (readonly CellKindName[])[];
  };
  readonly enemies: readonly ViewEnemy[];
};
