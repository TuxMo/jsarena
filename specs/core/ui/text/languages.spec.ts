import { CombatantLanguages, LanguageText } from "@src/core/ui/text/languages";
import { describe, expect, it } from "vitest";

describe("LanguageText.name", () => {
  it("names a supported language for players", () => {
    expect(new LanguageText("javascript").name()).toBe("JavaScript");
  });
  it("falls back to the language ID for a language without a display name", () => {
    expect(new LanguageText("python").name()).toBe("python");
  });
});

describe("LanguageText.logLine", () => {
  it("labels a JavaScript log line the way JavaScript writes it", () => {
    expect(new LanguageText("javascript").logLine("thinking")).toBe("console.log: thinking");
  });
  it("labels a log line neutrally for a language without its own label", () => {
    expect(new LanguageText(undefined).logLine("thinking")).toBe("Logged: thinking");
  });
});

describe("CombatantLanguages", () => {
  it("finds each combatant's language and nothing for others", () => {
    const appearance = {
      seed: 1,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    };
    const languageOf = new CombatantLanguages([
      { actorId: "hero", role: "player", appearance, language: "javascript" },
      { actorId: "bat", role: "dummy", appearance },
    ]);
    expect([languageOf.of("hero"), languageOf.of("bat"), languageOf.of("ghost")]).toEqual([
      "javascript",
      undefined,
      undefined,
    ]);
  });
});
