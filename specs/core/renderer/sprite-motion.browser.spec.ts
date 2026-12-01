import { type SpecScene, specScene } from "@specs/helpers/ui/scene";
import { RestingLooks } from "@src/core/renderer/motion/resting-looks";
import type { Movable } from "@src/core/renderer/motion/types";
import type { PresentedActor } from "@src/core/renderer/presentation";
import { SpriteMotion } from "@src/core/renderer/sprite-motion";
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
  appearance: {
    seed: 1,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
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

describe("RestingLooks.of", () => {
  it.each([
    [undefined, { alpha: 1, scaleY: 1 }],
    ["collapse", { alpha: 0.4, scaleY: 0.6 }],
    ["slump", { alpha: 0.85, scaleY: 0.9 }],
    ["lunge", { alpha: 1, scaleY: 1 }],
  ] as const)("rests a %s monster at %o", (pose, look) => {
    expect(RestingLooks.ALL.of(pose)).toEqual(look);
  });
});

describe("moveSprite without animation", () => {
  it("jumps straight to the cell with its resting look", () => {
    new SpriteMotion(movable).move(
      { ...actor, pose: "collapse" },
      {
        target: TARGET,
        scale: 0.8,
        depth: 4,
        motion: { animate: false, durationMilliseconds: 300 },
      },
    );
    const { container } = movable;
    expect([
      container.x,
      container.y,
      container.alpha,
      container.scaleX,
      container.scaleY,
      container.depth,
    ]).toEqual([50, 60, 0.4, 0.8, 0.48, 4]);
  });
});

describe("moveSprite with animation", () => {
  const motion = { animate: true, durationMilliseconds: 300 };

  it("places the first frame immediately before animation can be suspended", () => {
    const sprite = new SpriteMotion(movable);
    sprite.move(actor, { target: TARGET, scale: 0.8, depth: 4, motion });
    expect([movable.container.x, movable.container.y]).toEqual([50, 60]);
  });

  it("glides between later cells", () => {
    const sprite = new SpriteMotion(movable);
    sprite.move(actor, { target: { x: 20, y: 30 }, scale: 0.8, depth: 4, motion });
    sprite.move(actor, { target: TARGET, scale: 0.8, depth: 4, motion });
    expect(tweenedKeys(movable.container)).toEqual(["x", "y", "alpha", "scaleX", "scaleY"]);
  });

  it("stops an earlier glide before starting a new one", () => {
    new SpriteMotion(movable).move(actor, { target: TARGET, scale: 0.8, depth: 4, motion });
    new SpriteMotion(movable).move(actor, { target: TARGET, scale: 0.8, depth: 4, motion });
    expect(spec.scene.tweens.getTweensOf(movable.container)).toHaveLength(1);
  });

  it.each([
    ["lunge", ["x", "y"]],
    ["bump", ["x", "y"]],
    ["hit", ["alpha"]],
  ] as const)("adds a %s flourish to the body", (pose, keys) => {
    new SpriteMotion(movable).move(
      { ...actor, pose },
      { target: TARGET, scale: 0.8, depth: 4, motion },
    );
    expect(tweenedKeys(movable.body)).toEqual(keys);
  });

  it("hops the monster in victory", () => {
    new SpriteMotion(movable).move(
      { ...actor, pose: "victory" },
      { target: TARGET, scale: 0.8, depth: 4, motion },
    );
    expect(tweenedKeys(movable.body)).toEqual(["y"]);
  });

  it("lets a winning move still arrive on its target cell", () => {
    new SpriteMotion(movable).move(
      { ...actor, pose: "victory" },
      { target: TARGET, scale: 0.8, depth: 4, motion },
    );
    expect(tweenedKeys(movable.container).filter((key) => key === "y")).toEqual(["y"]);
  });

  it("adds no flourish without a pose", () => {
    new SpriteMotion(movable).move(actor, { target: TARGET, scale: 0.8, depth: 4, motion });
    expect(tweenedKeys(movable.body)).toEqual([]);
  });
});

describe("moveSprite between steps", () => {
  it("stops an earlier flourish and returns the body to rest before the next step", () => {
    const motion = { animate: true, durationMilliseconds: 300 };
    new SpriteMotion(movable).move(
      { ...actor, pose: "lunge" },
      { target: TARGET, scale: 0.8, depth: 4, motion },
    );
    movable.body.setPosition(12, 9).setAlpha(0.3);
    new SpriteMotion(movable).move(actor, {
      target: TARGET,
      scale: 0.8,
      depth: 4,
      motion: { animate: false, durationMilliseconds: 300 },
    });
    const { body } = movable;
    expect([spec.scene.tweens.getTweensOf(body).length, body.x, body.y, body.alpha]).toEqual([
      0, 0, -5, 1,
    ]);
  });
});
