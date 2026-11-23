import { StrategySourceShape } from "@src/core/shape/text";
import {
  AppearanceIdentityShape,
  ForkSourceShape,
  StrategyShape,
} from "@src/core/storage/shapes/strategy";
import { describe, expect, it } from "vitest";

describe("AppearanceIdentityShape", () => {
  const shape = new AppearanceIdentityShape();
  const recipe = {
    silhouette: "skeleton",
    paletteId: "bone",
    eyes: "hollow",
    mouth: "teeth",
    accessory: "hat",
  };
  it("accepts an unsigned 32-bit seed, version, and compatible explicit recipe", () => {
    const identity = { seed: 4_294_967_295, generatorVersion: 2, recipe };
    expect(shape.parse(identity).isAccepted()).toBe(true);
  });
  it.each([
    ["a negative seed", { seed: -1, generatorVersion: 2, recipe }],
    ["a seed beyond 32 bits", { seed: 2 ** 32, generatorVersion: 2, recipe }],
    ["a fractional seed", { seed: 1.5, generatorVersion: 2, recipe }],
    ["a zero generator version", { seed: 1, generatorVersion: 0, recipe }],
    ["a missing seed", { generatorVersion: 2, recipe }],
    ["a missing recipe", { seed: 1, generatorVersion: 2 }],
    ["an invalid trait", { seed: 1, generatorVersion: 2, recipe: { ...recipe, eyes: "tiny" } }],
    [
      "an incompatible trait",
      { seed: 1, generatorVersion: 2, recipe: { ...recipe, eyes: "tall" } },
    ],
    ["an extra key", { seed: 1, generatorVersion: 2, recipe, color: "red" }],
    ["a string", "seed"],
    ["null", null],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(shape.parse(value).isAccepted()).toBe(false);
  });
});
describe("StrategySourceShape", () => {
  const shape = new StrategySourceShape();
  it("accepts source within 32 KiB", () => {
    expect(shape.parse("function decide() {}").isAccepted()).toBe(true);
  });
  it("measures the limit in UTF-8 bytes", () => {
    expect(shape.parse("👻".repeat(8 * 1024 + 1)).isAccepted()).toBe(false);
  });
  it("rejects anything that is not text", () => {
    expect(shape.parse(42).isAccepted()).toBe(false);
  });
});
describe("StrategyShape", () => {
  const shape = new StrategyShape();
  it("accepts a language name with source", () => {
    expect(shape.parse({ language: "javascript", source: "x" }).isAccepted()).toBe(true);
  });
  it.each([
    ["a missing language", { source: "x" }],
    ["an uppercase language", { language: "Python", source: "x" }],
    ["a language with spaces", { language: "java script", source: "x" }],
    ["an overlong language", { language: "a".repeat(33), source: "x" }],
    ["oversized source", { language: "javascript", source: "x".repeat(40_000) }],
    ["an extra key", { language: "javascript", source: "x", entry: "decide" }],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(shape.parse(value).isAccepted()).toBe(false);
  });
});
describe("ForkSourceShape", () => {
  const shape = new ForkSourceShape();
  it("accepts an item with a positive revision", () => {
    expect(shape.parse({ itemId: "bot-1", revision: 3 }).isAccepted()).toBe(true);
  });
  it.each([
    ["an empty item", { itemId: "", revision: 1 }],
    ["a zero revision", { itemId: "bot-1", revision: 0 }],
    ["an extra key", { itemId: "bot-1", revision: 1, more: true }],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(shape.parse(value).isAccepted()).toBe(false);
  });
});
