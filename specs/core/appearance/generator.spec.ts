import { GeneratorVersion } from "@src/core/appearance/catalog";
import { AppearanceGenerator } from "@src/core/appearance/generator";
import { Silhouettes } from "@src/core/appearance/silhouette";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const CURRENT_GENERATOR_VERSION = GeneratorVersion.CURRENT.value();
const generateAppearance = (identity: { seed: number; generatorVersion: number }) =>
  AppearanceGenerator.CURRENT.generate(identity);
const rerollAppearance = (identity: { seed: number; generatorVersion: number }, entropy: number) =>
  AppearanceGenerator.CURRENT.reroll(identity, entropy);
const seeds = Array.from({ length: 240 }, (_, index) => index * 7919 + 13);

describe("generateAppearance", () => {
  it("produces the same structure for the same seed and version", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 32 - 1 }), (seed) => {
        const identity = { seed, generatorVersion: CURRENT_GENERATOR_VERSION };
        expect(generateAppearance(identity)).toEqual(generateAppearance(identity));
      }),
    );
  });

  it("keeps the identity it was generated from", () => {
    expect(
      generateAppearance({ seed: 42, generatorVersion: CURRENT_GENERATOR_VERSION }),
    ).toMatchObject({
      seed: 42,
      generatorVersion: CURRENT_GENERATOR_VERSION,
      fallback: false,
    });
  });

  it("uses all four silhouettes across a range of seeds", () => {
    const silhouettes = new Set(
      seeds.map((seed) => generateAppearance({ seed, generatorVersion: 1 }).silhouette),
    );
    expect([...silhouettes].sort()).toEqual(["blob", "ghost", "imp", "skeleton"]);
  });

  it("uses all six palettes across a range of seeds", () => {
    const palettes = new Set(
      seeds.map((seed) => generateAppearance({ seed, generatorVersion: 1 }).paletteId),
    );
    expect(palettes.size).toBe(6);
  });

  it("only combines parts that the silhouette allows", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 32 - 1 }), (seed) => {
        const appearance = generateAppearance({ seed, generatorVersion: 1 });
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
    expect(generateAppearance({ seed: 42, generatorVersion: 999 })).toMatchObject({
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
    expect(rerollAppearance({ seed: 5, generatorVersion: 1 }, 77)).toEqual({
      seed: 77,
      generatorVersion: CURRENT_GENERATOR_VERSION,
    });
  });

  it("never returns the same seed it was given", () => {
    expect(rerollAppearance({ seed: 77, generatorVersion: 1 }, 77).seed).not.toBe(77);
  });

  it("keeps seeds in the unsigned 32-bit range", () => {
    expect(rerollAppearance({ seed: 0, generatorVersion: 1 }, 2 ** 32 + 5).seed).toBe(5);
  });
});
