import { GeneratorVersion } from "@src/core/appearance/catalog";
import { AppearanceGenerator } from "@src/core/appearance/generator";
import { Silhouettes } from "@src/core/appearance/silhouette";
import type { AppearanceIdentity } from "@src/core/contracts/appearance";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const CURRENT_GENERATOR_VERSION = GeneratorVersion.CURRENT.value();
const generateAppearance = (identity: AppearanceIdentity) =>
  AppearanceGenerator.CURRENT.generate(identity);
const rerollAppearance = (identity: AppearanceIdentity, entropy: number) =>
  AppearanceGenerator.CURRENT.reroll(identity, entropy);
const seeds = Array.from({ length: 240 }, (_, index) => index * 7919 + 13);

describe("generateAppearance", () => {
  it("creates an explicit reproducible recipe for a seed", () => {
    expect(AppearanceGenerator.CURRENT.create(42)).toEqual({
      seed: 42,
      generatorVersion: CURRENT_GENERATOR_VERSION,
      recipe: {
        silhouette: "blob",
        paletteId: "pumpkin",
        eyes: "tall",
        mouth: "fangs",
        accessory: "none",
      },
    });
  });

  it("renders the choices stored in the recipe", () => {
    const identity = AppearanceGenerator.CURRENT.create(42);
    const changed = { ...identity, recipe: { ...identity.recipe, paletteId: "bog" as const } };
    expect(generateAppearance(changed).paletteId).toBe("bog");
  });

  it("produces the same structure for the same seed and version", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 32 - 1 }), (seed) => {
        const identity = AppearanceGenerator.CURRENT.create(seed);
        expect(generateAppearance(identity)).toEqual(generateAppearance(identity));
      }),
    );
  });

  it("keeps the identity it was generated from", () => {
    expect(generateAppearance(AppearanceGenerator.CURRENT.create(42))).toMatchObject({
      seed: 42,
      generatorVersion: CURRENT_GENERATOR_VERSION,
      fallback: false,
    });
  });

  it("uses all four silhouettes across a range of seeds", () => {
    const silhouettes = new Set(
      seeds.map((seed) => generateAppearance(AppearanceGenerator.CURRENT.create(seed)).silhouette),
    );
    expect([...silhouettes].sort()).toEqual(["blob", "ghost", "imp", "skeleton"]);
  });

  it("uses all six palettes across a range of seeds", () => {
    const palettes = new Set(
      seeds.map((seed) => generateAppearance(AppearanceGenerator.CURRENT.create(seed)).paletteId),
    );
    expect(palettes.size).toBe(6);
  });

  it("only combines parts that the silhouette allows", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 32 - 1 }), (seed) => {
        const appearance = generateAppearance(AppearanceGenerator.CURRENT.create(seed));
        const silhouette = Silhouettes.ALL.find(appearance.silhouette);
        expect([
          silhouette.eyes().includes(appearance.eyes),
          silhouette.mouths().includes(appearance.mouth),
          silhouette.accessories().includes(appearance.accessory),
        ]).toEqual([true, true, true]);
      }),
    );
  });

  it("falls back to a labeled neutral appearance for an unknown generator version", () => {
    const identity = { ...AppearanceGenerator.CURRENT.create(42), generatorVersion: 999 };
    expect(generateAppearance(identity)).toMatchObject({
      seed: 42,
      generatorVersion: 999,
      fallback: true,
      silhouette: "ghost",
      accessory: "none",
    });
  });
});

describe("rerollAppearance", () => {
  it("draws a new seed from the provided entropy with the current generator", () => {
    const current = AppearanceGenerator.CURRENT.create(5);
    expect(rerollAppearance(current, 77)).toEqual(AppearanceGenerator.CURRENT.create(77));
  });

  it("never returns the same seed it was given", () => {
    const current = AppearanceGenerator.CURRENT.create(77);
    expect(rerollAppearance(current, 77).seed).not.toBe(77);
  });

  it("keeps seeds in the unsigned 32-bit range", () => {
    const current = AppearanceGenerator.CURRENT.create(0);
    expect(rerollAppearance(current, 2 ** 32 + 5).seed).toBe(5);
  });
});
