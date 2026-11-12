import { type SpecScene, specScene } from "@specs/helpers/ui/scene";
import { HealthBar } from "@src/core/renderer/health-bar";
import type Phaser from "phaser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

let spec: SpecScene;
let container: Phaser.GameObjects.Container;

beforeEach(async () => {
  spec = await specScene();
  container = spec.scene.add.container(0, 0);
});

afterEach(() => {
  spec.destroy();
});

function parts() {
  const [back, fill, text] = container.list as [
    Phaser.GameObjects.Rectangle,
    Phaser.GameObjects.Rectangle,
    Phaser.GameObjects.Text,
  ];
  return { back, fill, text };
}

describe("HealthBar", () => {
  it("adds a back, a fill, and a number to the sprite, below the monster", () => {
    new HealthBar(spec.scene, container, 100);
    const { back, fill, text } = parts();
    expect([container.list.length, back.y, fill.y, text.y]).toEqual([3, 40, 40, 40]);
  });

  it("fills in proportion to the remaining health and shows the numbers", () => {
    new HealthBar(spec.scene, container, 100).show(6, 10);
    const { fill, text } = parts();
    expect([fill.scaleX, text.text]).toEqual([0.6, "6/10"]);
  });

  it("never fills below empty", () => {
    new HealthBar(spec.scene, container, 100).show(-2, 10);
    expect(parts().fill.scaleX).toBe(0);
  });
});
