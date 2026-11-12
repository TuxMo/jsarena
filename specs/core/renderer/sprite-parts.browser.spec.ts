import { type SpecScene, specScene } from "@specs/helpers/ui/scene";
import { labelStyle, layerImage, ROLE_COLORS, roleMarker } from "@src/core/renderer/sprite-parts";
import type Phaser from "phaser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

let spec: SpecScene;

beforeEach(async () => {
  spec = await specScene();
});

afterEach(() => {
  spec.destroy();
});

function commands(marker: Phaser.GameObjects.Graphics): unknown[] {
  return (marker as unknown as { commandBuffer: unknown[] }).commandBuffer;
}

describe("roleMarker", () => {
  it.each([
    ["player", ROLE_COLORS.player],
    ["opponent", ROLE_COLORS.opponent],
    ["dummy", ROLE_COLORS.dummy],
  ] as const)("outlines a %s in its role color", (role, color) => {
    expect(commands(roleMarker(spec.scene, role, 100))).toContain(color);
  });

  it("gives each role a different shape", () => {
    const shapes = (["player", "opponent", "dummy"] as const).map((role) =>
      JSON.stringify(commands(roleMarker(spec.scene, role, 100))),
    );
    expect(new Set(shapes).size).toBe(3);
  });
});

describe("layerImage", () => {
  it("draws a texture layer at most of a cell, slightly above center", () => {
    const image = layerImage(spec.scene, "__DEFAULT", 100);
    expect([image.displayWidth, image.displayHeight, image.y]).toEqual([78, 78, -5]);
  });
});

describe("labelStyle", () => {
  it("scales the label with the cell", () => {
    expect(labelStyle(100).fontSize).toBe("16px");
  });

  it("keeps small labels readable", () => {
    expect(labelStyle(20).fontSize).toBe("11px");
  });
});
