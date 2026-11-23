import type { Appearance } from "@src/core/appearance/catalog";
import { type ExpressionName, Expressions } from "@src/core/appearance/expression";
import { FaceLayer } from "@src/core/appearance/face-layer";
import { AppearanceGenerator } from "@src/core/appearance/generator";
import type { AppearanceIdentity } from "@src/core/contracts/appearance";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const SVG_SIZE = 64;
const EXPRESSIONS = Expressions.ALL.names();
function faceSvg(look: Appearance, expression: ExpressionName): string {
  return new FaceLayer(look).svg(expression);
}
function generateAppearance(identity: AppearanceIdentity): Appearance {
  return AppearanceGenerator.CURRENT.generate(identity);
}
const appearance = generateAppearance({
  seed: 8,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
});

describe("faceSvg", () => {
  it("draws a distinct face for each of the five expressions", () => {
    const faces = new Set(EXPRESSIONS.map((expression) => faceSvg(appearance, expression)));
    expect([EXPRESSIONS.length, faces.size]).toEqual([5, 5]);
  });

  it("renders the same markup for the same appearance and expression", () => {
    expect(faceSvg(appearance, "focused")).toBe(faceSvg({ ...appearance }, "focused"));
  });

  it("draws neutral eyes in the appearance's eye style", () => {
    expect(faceSvg({ ...appearance, eyes: "round" }, "neutral")).not.toBe(
      faceSvg({ ...appearance, eyes: "tall" }, "neutral"),
    );
  });

  it("draws neutral mouths in the appearance's mouth style", () => {
    expect(faceSvg({ ...appearance, mouth: "grin" }, "neutral")).not.toBe(
      faceSvg({ ...appearance, mouth: "fangs" }, "neutral"),
    );
  });

  it("places the face at the silhouette's face anchor", () => {
    expect(faceSvg({ ...appearance, silhouette: "blob" }, "neutral")).not.toBe(
      faceSvg({ ...appearance, silhouette: "ghost" }, "neutral"),
    );
  });

  it("stays inside the safe drawing box for every seed and expression", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 2 ** 32 - 1 }),
        fc.constantFrom(...EXPRESSIONS),
        (seed, expression) => {
          const identity = AppearanceGenerator.CURRENT.create(seed);
          const markup = faceSvg(generateAppearance(identity), expression);
          const svg = markup.slice(markup.indexOf(">") + 1).replace(/#[0-9a-f]{6}/g, "");
          const numbers = [...svg.matchAll(/-?\d+(\.\d+)?/g)].map((match) => Number(match[0]));
          expect(numbers.every((value) => value >= 0 && value <= SVG_SIZE)).toBe(true);
        },
      ),
    );
  });

  it("contains no scripts, text, or links", () => {
    expect(EXPRESSIONS.map((expression) => faceSvg(appearance, expression)).join("")).not.toMatch(
      /<script|<text|href|url\(/i,
    );
  });
});
