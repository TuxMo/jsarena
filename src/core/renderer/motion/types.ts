import type Phaser from "phaser";
import type { Coordinates } from "../../contracts/state";
export type Motion = { readonly animate: boolean; readonly durationMilliseconds: number };
export type Movable = {
  readonly container: Phaser.GameObjects.Container;
  readonly body: Phaser.GameObjects.Image;
  readonly size: number;
};
export type Placement = {
  readonly target: Coordinates;
  readonly scale: number;
  readonly depth: number;
  readonly motion: Motion;
};
export type RestingValues = { readonly alpha: number; readonly scaleY: number };
