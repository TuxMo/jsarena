import { BotSource } from "@src/core/responses/bot-source";
import type { BotPageView } from "@src/core/responses/gallery";
import { describe, expect, it } from "vitest";

const withheld: BotPageView = {
  id: "item-1",
  displayName: "Crypt Keeper",
  description: "Guards the crypt.",
  ownerHandle: "tess",
  appearance: {
    seed: 4,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  firstPublishedAt: 1,
  revision: 1,
  rating: 1000,
  ranked: false,
  verifiedMatches: 0,
  verifiedWins: 0,
  forkedFrom: null,
  language: "javascript",
  ownedByRequester: false,
  visibility: "public",
};
const shown = { ...withheld, source: "function decide() {}" };
const views = { published: (source: string) => `public:${source}`, withheld: () => "withheld" };
describe("BotSource", () => {
  it("hands the source of a bot that publishes it to the published view", () => {
    expect(BotSource.of(shown).show(views)).toBe("public:function decide() {}");
  });
  it("uses the withheld view for a bot that keeps its source private", () => {
    expect(BotSource.of(withheld).show(views)).toBe("withheld");
  });
});
