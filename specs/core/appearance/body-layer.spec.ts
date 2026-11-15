import { BodyLayer } from "@src/core/appearance/body-layer";
import type { Appearance } from "@src/core/appearance/catalog";
import { AppearanceGenerator } from "@src/core/appearance/generator";
import { Palettes } from "@src/core/appearance/palette";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const SVG_SIZE = 64;
const seedArbitrary = fc.integer({ min: 0, max: 2 ** 32 - 1 });

function bodySvg(appearance: Appearance): string {
  return new BodyLayer(appearance).svg();
}
function generateAppearance(identity: { seed: number; generatorVersion: number }): Appearance {
  return AppearanceGenerator.CURRENT.generate(identity);
}
function numbersIn(svg: string): number[] {
  const drawing = svg.slice(svg.indexOf(">") + 1).replace(/#[0-9a-f]{6}/g, "");
  return [...drawing.matchAll(/-?\d+(\.\d+)?/g)].map((match) => Number(match[0]));
}

describe("bodySvg", () => {
  it("is a standalone SVG document with a square view box", () => {
    const svg = bodySvg(generateAppearance({ seed: 3, generatorVersion: 1 }));
    expect(
      svg.startsWith(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_SIZE}" height="${SVG_SIZE}" viewBox="0 0 ${SVG_SIZE} ${SVG_SIZE}">`,
      ),
    ).toBe(true);
  });

  it("renders the same markup for the same appearance", () => {
    const appearance = generateAppearance({ seed: 3, generatorVersion: 1 });
    expect(bodySvg(appearance)).toBe(bodySvg({ ...appearance }));
  });

  it("fills the body with the appearance's palette", () => {
    const appearance = generateAppearance({ seed: 3, generatorVersion: 1 });
    const palette = Palettes.ALL.find(appearance.paletteId);
    expect(bodySvg(appearance)).toContain(`fill="${palette.body()}"`);
  });

  it("contains no scripts, text, links, external references, or event handlers", () => {
    fc.assert(
      fc.property(seedArbitrary, (seed) => {
        expect(bodySvg(generateAppearance({ seed, generatorVersion: 1 }))).not.toMatch(
          /<script|<text|<image|<a |href|url\(|on[a-z]+=/i,
        );
      }),
    );
  });

  it("keeps all geometry inside the safe drawing box", () => {
    fc.assert(
      fc.property(seedArbitrary, (seed) => {
        const numbers = numbersIn(bodySvg(generateAppearance({ seed, generatorVersion: 1 })));
        expect(numbers.every((value) => value >= 0 && value <= SVG_SIZE)).toBe(true);
      }),
    );
  });

  it("draws different silhouettes differently", () => {
    const base = generateAppearance({ seed: 3, generatorVersion: 1 });
    expect(bodySvg({ ...base, silhouette: "ghost" })).not.toBe(
      bodySvg({ ...base, silhouette: "imp" }),
    );
  });

  it("draws the accessory only when there is one", () => {
    const base = generateAppearance({ seed: 3, generatorVersion: 1 });
    expect(bodySvg({ ...base, silhouette: "imp", accessory: "horns" }).length).toBeGreaterThan(
      bodySvg({ ...base, silhouette: "imp", accessory: "none" }).length,
    );
  });
});
