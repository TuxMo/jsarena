import { BodyLayer } from "@src/core/appearance/body-layer";
import type { Appearance } from "@src/core/appearance/catalog";
import { AppearanceGenerator } from "@src/core/appearance/generator";
import { Palettes } from "@src/core/appearance/palette";
import type { AppearanceIdentity } from "@src/core/contracts/appearance";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const SVG_SIZE = 64;
const seedArbitrary = fc.integer({ min: 0, max: 2 ** 32 - 1 });

function bodySvg(appearance: Appearance): string {
  return new BodyLayer(appearance).svg();
}
function generateAppearance(identity: AppearanceIdentity): Appearance {
  return AppearanceGenerator.CURRENT.generate(identity);
}
function numbersIn(svg: string): number[] {
  const drawing = svg.slice(svg.indexOf(">") + 1).replace(/#[0-9a-f]{6}/g, "");
  return [...drawing.matchAll(/-?\d+(\.\d+)?/g)].map((match) => Number(match[0]));
}

describe("bodySvg", () => {
  it("is a standalone SVG document with a square view box", () => {
    const svg = bodySvg(
      generateAppearance({
        seed: 3,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      }),
    );
    expect(
      svg.startsWith(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_SIZE}" height="${SVG_SIZE}" viewBox="0 0 ${SVG_SIZE} ${SVG_SIZE}">`,
      ),
    ).toBe(true);
  });

  it("renders the same markup for the same appearance", () => {
    const appearance = generateAppearance({
      seed: 3,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
    expect(bodySvg(appearance)).toBe(bodySvg({ ...appearance }));
  });

  it("fills the body with the appearance's palette", () => {
    const appearance = generateAppearance({
      seed: 3,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
    const palette = Palettes.ALL.find(appearance.paletteId);
    expect(bodySvg(appearance)).toContain(`fill="${palette.body()}"`);
  });

  it("uses the approved bold outline with dimensional shade and highlight treatments", () => {
    const appearance = generateAppearance(AppearanceGenerator.CURRENT.create(42));
    expect(bodySvg(appearance)).toContain('stroke-width="4"');
    expect(bodySvg(appearance)).toContain(
      `fill="${Palettes.ALL.find(appearance.paletteId).shade()}"`,
    );
    expect(bodySvg(appearance)).toContain('stroke="#ffffff"');
  });

  it("models the body with silhouette-specific shade and rim contours", () => {
    const appearance = generateAppearance(AppearanceGenerator.CURRENT.create(42));
    expect(bodySvg(appearance)).toContain('opacity="0.48"');
    expect(bodySvg(appearance)).toContain('opacity="0.68"');
  });

  it("builds the witch hat from a bent crown, dimensional shade, and solid brim", () => {
    const identity = AppearanceGenerator.CURRENT.create(403);
    const appearance = generateAppearance(identity);
    const palette = Palettes.ALL.find(appearance.paletteId);
    const svg = bodySvg(appearance);
    expect(svg.match(new RegExp(`fill="${palette.accent()}"`, "g"))?.length).toBe(2);
    expect(svg).toContain(`fill="${palette.shade()}"`);
  });

  it("contains no scripts, text, links, external references, or event handlers", () => {
    fc.assert(
      fc.property(seedArbitrary, (seed) => {
        expect(bodySvg(generateAppearance(AppearanceGenerator.CURRENT.create(seed)))).not.toMatch(
          /<script|<text|<image|<a |href|url\(|on[a-z]+=/i,
        );
      }),
    );
  });

  it("keeps all geometry inside the safe drawing box", () => {
    fc.assert(
      fc.property(seedArbitrary, (seed) => {
        const identity = AppearanceGenerator.CURRENT.create(seed);
        const numbers = numbersIn(bodySvg(generateAppearance(identity)));
        expect(numbers.every((value) => value >= 0 && value <= SVG_SIZE)).toBe(true);
      }),
    );
  });

  it("draws different silhouettes differently", () => {
    const base = generateAppearance({
      seed: 3,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
    expect(bodySvg({ ...base, silhouette: "ghost" })).not.toBe(
      bodySvg({ ...base, silhouette: "imp" }),
    );
  });

  it("draws the accessory only when there is one", () => {
    const base = generateAppearance({
      seed: 3,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
    expect(bodySvg({ ...base, silhouette: "imp", accessory: "horns" }).length).toBeGreaterThan(
      bodySvg({ ...base, silhouette: "imp", accessory: "none" }).length,
    );
  });
});
