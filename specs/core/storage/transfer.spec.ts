import { StrategyExport, StrategyImport } from "@src/core/storage/transfer";
import { describe, expect, it } from "vitest";

const SUPPORTED = ["javascript"];
const portable = {
  name: "Lantern",
  strategy: { language: "javascript", source: "function decide() { return { type: 'wait' }; }" },
  appearance: {
    seed: 9,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
};

function fileWith(overrides: Record<string, unknown>): string {
  return JSON.stringify({ ...JSON.parse(new StrategyExport(portable).text()), ...overrides });
}

describe("exportStrategy", () => {
  it("writes a versioned strategy file that names its language", () => {
    expect(JSON.parse(new StrategyExport(portable).text())).toEqual({
      format: "jsarena-strategy",
      schemaVersion: 2,
      apiVersion: 1,
      ...portable,
    });
  });
});

describe("importStrategy", () => {
  it("reads back an exported strategy", () => {
    expect(new StrategyImport(new StrategyExport(portable).text(), SUPPORTED).result()).toEqual({
      ok: true,
      portable,
    });
  });

  it("refuses a file larger than 64 KiB before parsing it", () => {
    expect(new StrategyImport(" ".repeat(64 * 1024 + 1), SUPPORTED).result()).toEqual({
      ok: false,
      problem: "too-large",
    });
  });

  it("refuses a strategy in a language this version cannot run", () => {
    expect(
      new StrategyImport(
        fileWith({ strategy: { language: "python", source: "def decide(state): pass" } }),
        SUPPORTED,
      ).result(),
    ).toEqual({
      ok: false,
      problem: "unsupported-language",
    });
  });

  it("accepts any language the caller supports", () => {
    const python = fileWith({
      strategy: { language: "python", source: "def decide(state): pass" },
    });
    expect(new StrategyImport(python, ["javascript", "python"]).result()).toMatchObject({
      ok: true,
      portable: { strategy: { language: "python" } },
    });
  });

  it.each([
    ["text that is not JSON", "{oops", "not-json"],
    ["JSON that is not an object", "[1,2]", "not-a-strategy"],
    ["a different file format", fileWith({ format: "other" }), "not-a-strategy"],
    ["a newer schema", fileWith({ schemaVersion: 3 }), "unsupported-version"],
    [
      "a file from before strategies named their language",
      JSON.stringify({
        format: "jsarena-strategy",
        schemaVersion: 1,
        apiVersion: 1,
        name: "Old",
        source: "function decide() {}",
        appearance: {
          seed: 1,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
      }),
      "unsupported-version",
    ],
    ["a newer player API", fileWith({ apiVersion: 2 }), "unsupported-version"],
    ["a blank name", fileWith({ name: "   " }), "invalid-name"],
    ["a name that is not text", fileWith({ name: 7 }), "invalid-name"],
    ["a name longer than 60 characters", fileWith({ name: "n".repeat(61) }), "invalid-name"],
    ["a name with control characters", fileWith({ name: "bad\u0007name" }), "invalid-name"],
    [
      "source over the size limit",
      fileWith({ strategy: { language: "javascript", source: "x".repeat(32 * 1024 + 1) } }),
      "invalid-source",
    ],
    ["a strategy that is not an object", fileWith({ strategy: "x" }), "invalid-source"],
    [
      "a strategy without source",
      fileWith({ strategy: { language: "javascript" } }),
      "invalid-source",
    ],
    ["a strategy without a language", fileWith({ strategy: { source: "x" } }), "invalid-language"],
    [
      "a strategy with an extra field",
      fileWith({ strategy: { language: "javascript", source: "x", entry: "decide" } }),
      "invalid-source",
    ],
    [
      "a malformed language name",
      fileWith({ strategy: { language: "Java Script!", source: "x" } }),
      "invalid-language",
    ],
    [
      "a malformed appearance",
      fileWith({
        appearance: {
          seed: "nine",
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
      }),
      "invalid-appearance",
    ],
    ["an unexpected field", fileWith({ owner: "someone" }), "not-a-strategy"],
  ])("rejects %s", (_description, text, problem) => {
    void _description;
    expect(new StrategyImport(text, SUPPORTED).result()).toEqual({ ok: false, problem });
  });

  it("trims the name it imports", () => {
    expect(new StrategyImport(fileWith({ name: "  Lantern  " }), SUPPORTED).result()).toMatchObject(
      {
        ok: true,
        portable: { name: "Lantern" },
      },
    );
  });
});
