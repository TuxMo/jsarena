import type Phaser from "phaser";
import { POSES, type Pose } from "../appearance/reactions";
import type { Coordinates } from "../contracts/state";
import type { PresentedActor } from "./presentation";
import { LAYER_LIFT } from "./sprite-parts";

export type Motion = { readonly animate: boolean; readonly durationMilliseconds: number };

export type Movable = {
  readonly container: Phaser.GameObjects.Container;
  readonly body: Phaser.GameObjects.Image;
  readonly size: number;
};

export type Placement = { readonly target: Coordinates; readonly motion: Motion };

export type RestingLook = { readonly alpha: number; readonly scaleY: number };

type TweenConfig = Phaser.Types.Tweens.TweenBuilderConfig;

type Flourish = (movable: Movable, actor: PresentedActor, duration: number) => TweenConfig;

type Mover = (movable: Movable, actor: PresentedActor, placement: Placement) => void;

const LUNGE_REACH = 0.18;

const VICTORY_HOP = 0.18;

const HIT_ALPHA = 0.3;

const STANDING: RestingLook = { alpha: 1, scaleY: 1 };

const RESTING_LOOKS: Readonly<Partial<Record<Pose, RestingLook>>> = {
  [POSES.collapse]: { alpha: 0.4, scaleY: 0.6 },
  [POSES.slump]: { alpha: 0.85, scaleY: 0.9 },
};

const lunge: Flourish = ({ body, size }, actor, duration) => ({
  targets: body,
  x: actor.gaze.x * size * LUNGE_REACH,
  y: actor.gaze.y * size * LUNGE_REACH + size * LAYER_LIFT,
  duration: duration / 2,
  yoyo: true,
});

const FLOURISHES: Readonly<Partial<Record<Pose, Flourish>>> = {
  [POSES.lunge]: lunge,
  [POSES.bump]: lunge,
  [POSES.hit]: ({ body }, _actor, duration) => ({
    targets: body,
    alpha: HIT_ALPHA,
    duration: duration / 4,
    yoyo: true,
    repeat: 1,
  }),
  [POSES.victory]: ({ body, size }, _actor, duration) => ({
    targets: body,
    y: size * (LAYER_LIFT - VICTORY_HOP),
    duration: duration / 2,
    yoyo: true,
    repeat: 2,
  }),
};

export function restingLook(pose: Pose | undefined): RestingLook {
  return (pose === undefined ? undefined : RESTING_LOOKS[pose]) ?? STANDING;
}

export function moveSprite(movable: Movable, actor: PresentedActor, placement: Placement): void {
  movable.container.scene.tweens.killTweensOf([movable.container, movable.body]);
  restBody(movable);
  const mover = placement.motion.animate ? glide : jump;
  mover(movable, actor, placement);
}

function restBody({ body, size }: Movable): void {
  body.setPosition(0, size * LAYER_LIFT);
  body.setAlpha(1);
}

const jump: Mover = ({ container }, actor, { target }) => {
  const look = restingLook(actor.pose);
  container.setPosition(target.x, target.y);
  container.setAlpha(look.alpha);
  container.setScale(1, look.scaleY);
};

const glide: Mover = (movable, actor, { target, motion }) => {
  const look = restingLook(actor.pose);
  const duration = motion.durationMilliseconds;
  const { tweens } = movable.container.scene;
  tweens.add({ targets: movable.container, ...target, ...look, duration, ease: "Sine.easeInOut" });
  flourish(movable, actor, duration);
};

function flourish(movable: Movable, actor: PresentedActor, duration: number): void {
  const build = actor.pose === undefined ? undefined : FLOURISHES[actor.pose];
  if (build !== undefined) {
    movable.container.scene.tweens.add(build(movable, actor, duration));
  }
}
