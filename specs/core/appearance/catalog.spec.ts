import { PALETTES, paletteOf, SILHOUETTE_PARTS, SILHOUETTES } from "@src/core/appearance/catalog";
import { generateAppearance } from "@src/core/appearance/generator";
import { describe, expect, it } from "vitest";

const appearance = generateAppearance({ seed: 1, generatorVersion: 1 });

describe("paletteOf", () => {
  it("finds the palette named by the appearance", () => {
    expect(paletteOf({ ...appearance, paletteId: "bog" }).id).toBe("bog");
  });
});

describe("catalog", () => {
  it("offers six palettes with distinct IDs", () => {
    expect(new Set(PALETTES.map((palette) => palette.id)).size).toBe(6);
  });

  it("lets every silhouette go without an accessory", () => {
    expect(
      SILHOUETTES.every((silhouette) => SILHOUETTE_PARTS[silhouette].accessories.includes("none")),
    ).toBe(true);
  });

  it("keeps horns off the skeleton and ghost, whose crowns are too close to the edge", () => {
    expect([
      SILHOUETTE_PARTS.skeleton.accessories.includes("horns"),
      SILHOUETTE_PARTS.ghost.accessories.includes("horns"),
    ]).toEqual([false, false]);
  });
});
