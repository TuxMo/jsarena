import {
  hasExactKeys,
  isAppearanceIdentity,
  isLanguageId,
  isRecord,
  isStrategy,
  isStrategySource,
} from "@src/core/storage/validation";
import { describe, expect, it } from "vitest";

describe("isAppearanceIdentity", () => {
  it("accepts an unsigned 32-bit seed with a positive generator version", () => {
    expect(isAppearanceIdentity({ seed: 4_294_967_295, generatorVersion: 1 })).toBe(true);
  });

  it.each([
    ["a negative seed", { seed: -1, generatorVersion: 1 }],
    ["a seed beyond 32 bits", { seed: 2 ** 32, generatorVersion: 1 }],
    ["a fractional seed", { seed: 1.5, generatorVersion: 1 }],
    ["a zero generator version", { seed: 1, generatorVersion: 0 }],
    ["a missing seed", { generatorVersion: 1 }],
    ["an extra key", { seed: 1, generatorVersion: 1, color: "red" }],
    ["a string", "seed"],
    ["null", null],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(isAppearanceIdentity(value)).toBe(false);
  });
});

describe("isStrategySource", () => {
  it("accepts source within 32 KiB", () => {
    expect(isStrategySource("function decide() {}")).toBe(true);
  });

  it("measures the limit in UTF-8 bytes", () => {
    expect(isStrategySource("👻".repeat(8 * 1024 + 1))).toBe(false);
  });

  it("rejects anything that is not text", () => {
    expect(isStrategySource(42)).toBe(false);
  });
});

describe("isRecord", () => {
  it("accepts a plain object", () => {
    expect(isRecord({ a: 1 })).toBe(true);
  });

  it.each([
    ["null", null],
    ["an array", []],
    ["a number", 3],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(isRecord(value)).toBe(false);
  });
});

describe("hasExactKeys", () => {
  it("accepts exactly the listed keys in any order", () => {
    expect(hasExactKeys({ b: 1, a: 2 }, ["a", "b"])).toBe(true);
  });

  it("rejects a missing key", () => {
    expect(hasExactKeys({ a: 1 }, ["a", "b"])).toBe(false);
  });

  it("rejects an extra key", () => {
    expect(hasExactKeys({ a: 1, b: 2, c: 3 }, ["a", "b"])).toBe(false);
  });
});

describe("isStrategy", () => {
  it("accepts a language name with source", () => {
    expect(isStrategy({ language: "javascript", source: "x" })).toBe(true);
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
    expect(isStrategy(value)).toBe(false);
  });
});

describe("isLanguageId", () => {
  it.each(["javascript", "python", "c-sharp", "go2"])("accepts %s", (language) => {
    expect(isLanguageId(language)).toBe(true);
  });
  it.each([
    ["uppercase", "Python"],
    ["a leading digit", "2go"],
    ["spaces", "java script"],
    ["too long", "a".repeat(33)],
    ["not text", 7],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(isLanguageId(value)).toBe(false);
  });
});
