import { type SpecScene, specScene } from "@specs/helpers/ui/scene";
import type { PresentedActor } from "@src/core/renderer/presentation";
import { type Movable, moveSprite, restingLook } from "@src/core/renderer/sprite-motion";
import type Phaser from "phaser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

let spec: SpecScene;
let movable: Movable;

beforeEach(async () => {
  spec = await specScene();
  const body = spec.scene.add.image(0, 0, "__DEFAULT");
  movable = { container: spec.scene.add.container(0, 0, [body]), body, size: 100 };
});

afterEach(() => {
  spec.destroy();
});

const actor: PresentedActor = {
  actorId: "hero",
  role: "player",
  label: "You",
  appearance: { seed: 1, generatorVersion: 1 },
  position: { x: 0, y: 0 },
  health: 10,
  maxHealth: 10,
  status: "active",
  expression: "neutral",
  gaze: { x: 1, y: 0 },
};

const TARGET = { x: 50, y: 60 };

function tweenedKeys(target: object): string[] {
  return spec.scene.tweens
    .getTweensOf(target)
    .flatMap((tween) => tween.data.map((entry) => (entry as Phaser.Tweens.TweenData).key));
}

describe("restingLook", () => {
  it.each([
    [undefined, { alpha: 1, scaleY: 1 }],
    ["collapse", { alpha: 0.4, scaleY: 0.6 }],
    ["slump", { alpha: 0.85, scaleY: 0.9 }],
    ["lunge", { alpha: 1, scaleY: 1 }],
  ] as const)("rests a %s monster at %o", (pose, look) => {
    expect(restingLook(pose)).toEqual(look);
  });
});

describe("moveSprite without animation", () => {
  it("jumps straight to the cell with its resting look", () => {
    moveSprite(
      movable,
      { ...actor, pose: "collapse" },
      {
        target: TARGET,
        motion: { animate: false, durationMilliseconds: 300 },
      },
    );
    const { container } = movable;
    expect([container.x, container.y, container.alpha, container.scaleY]).toEqual([
      50, 60, 0.4, 0.6,
    ]);
  });
});

describe("moveSprite with animation", () => {
  const motion = { animate: true, durationMilliseconds: 300 };

  it("glides to the cell", () => {
    moveSprite(movable, actor, { target: TARGET, motion });
    expect(tweenedKeys(movable.container)).toEqual(["x", "y", "alpha", "scaleY"]);
  });

  it("stops an earlier glide before starting a new one", () => {
    moveSprite(movable, actor, { target: TARGET, motion });
    moveSprite(movable, actor, { target: TARGET, motion });
    expect(spec.scene.tweens.getTweensOf(movable.container)).toHaveLength(1);
  });

  it.each([
    ["lunge", ["x", "y"]],
    ["bump", ["x", "y"]],
    ["hit", ["alpha"]],
  ] as const)("adds a %s flourish to the body", (pose, keys) => {
    moveSprite(movable, { ...actor, pose }, { target: TARGET, motion });
    expect(tweenedKeys(movable.body)).toEqual(keys);
  });

  it("hops the monster in victory", () => {
    moveSprite(movable, { ...actor, pose: "victory" }, { target: TARGET, motion });
    expect(tweenedKeys(movable.body)).toEqual(["y"]);
  });

  it("lets a winning move still arrive on its target cell", () => {
    moveSprite(movable, { ...actor, pose: "victory" }, { target: TARGET, motion });
    expect(tweenedKeys(movable.container).filter((key) => key === "y")).toEqual(["y"]);
  });

  it("adds no flourish without a pose", () => {
    moveSprite(movable, actor, { target: TARGET, motion });
    expect(tweenedKeys(movable.body)).toEqual([]);
  });
});

describe("moveSprite between steps", () => {
  it("stops an earlier flourish and returns the body to rest before the next step", () => {
    const motion = { animate: true, durationMilliseconds: 300 };
    moveSprite(movable, { ...actor, pose: "lunge" }, { target: TARGET, motion });
    movable.body.setPosition(12, 9).setAlpha(0.3);
    moveSprite(movable, actor, {
      target: TARGET,
      motion: { animate: false, durationMilliseconds: 300 },
    });
    const { body } = movable;
    expect([spec.scene.tweens.getTweensOf(body).length, body.x, body.y, body.alpha]).toEqual([
      0, 0, -5, 1,
    ]);
  });
});
