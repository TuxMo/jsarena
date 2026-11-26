import { type SpecScene, specScene } from "@specs/helpers/ui/scene";
import { LabelStyle, LayerLift, SpriteParts } from "@src/core/renderer/sprite-parts";
import type Phaser from "phaser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

let spec: SpecScene;

beforeEach(async () => {
  spec = await specScene();
});

afterEach(() => {
  spec.destroy();
});

const ROLE_COLORS = { player: 0x7cf5ff, opponent: 0xff7ab8, dummy: 0xb9b2cf } as const;
const CONTACT_SHADOW = 0x05030a;
function commands(marker: Phaser.GameObjects.Graphics): unknown[] {
  return (marker as unknown as { commandBuffer: unknown[] }).commandBuffer;
}

describe("SpriteParts.roleMarker", () => {
  it.each([
    ["player", ROLE_COLORS.player],
    ["opponent", ROLE_COLORS.opponent],
    ["dummy", ROLE_COLORS.dummy],
  ] as const)("outlines a %s in its role color", (role, color) => {
    expect(commands(new SpriteParts(spec.scene, 100).roleMarker(role))).toContain(color);
  });

  it("gives each role a different shape", () => {
    const shapes = (["player", "opponent", "dummy"] as const).map((role) =>
      JSON.stringify(commands(new SpriteParts(spec.scene, 100).roleMarker(role))),
    );
    expect(new Set(shapes).size).toBe(3);
  });

  it("grounds every role marker with a contact shadow", () => {
    expect(commands(new SpriteParts(spec.scene, 100).roleMarker("player"))).toContain(
      CONTACT_SHADOW,
    );
  });
});

describe("SpriteParts.layerImage", () => {
  it("draws a texture layer at most of a cell, slightly above center", () => {
    const image = new SpriteParts(spec.scene, 100).layerImage("__DEFAULT");
    expect([image.displayWidth, image.displayHeight, image.y]).toEqual([88, 88, -5]);
  });
});

describe("LabelStyle", () => {
  it("scales the label with the cell", () => {
    expect(new LabelStyle(100).style().fontSize).toBe("16px");
  });

  it("keeps small labels readable", () => {
    expect(new LabelStyle(20).style().fontSize).toBe("11px");
  });
});
describe("LayerLift", () => {
  it("lifts a layer five percent of the cell above center", () => {
    expect([LayerLift.of(100).offset(), LayerLift.of(100).raisedBy(0.15)]).toEqual([-5, -20]);
  });
});
