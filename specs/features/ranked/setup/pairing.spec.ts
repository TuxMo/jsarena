import { botOf, entryOf } from "@specs/features/gallery/fixtures/bots";
import type { BotPage } from "@src/app/api/endpoints/published";
import { RankedPairing } from "@src/features/ranked/setup/pairing";
import { describe, expect, it } from "vitest";

const OWN = {
  ...entryOf({ id: "own-1" }),
  moderation: "visible",
  moderationReason: null,
  rank: 3,
};
const VIEWS = { ready: (attempt: unknown) => attempt, withheld: () => "withheld" };

describe("RankedPairing", () => {
  it("pairs the player's public strategy with the chosen opponent", () => {
    const bot = botOf({ source: "function decide() {}" }) as BotPage;
    expect(new RankedPairing(bot, OWN).show("rival-1", VIEWS)).toEqual({
      ownItemId: "own-1",
      opponentItemId: "rival-1",
      strategy: { language: "javascript", source: "function decide() {}" },
      appearance: {
        seed: 7,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
    });
  });

  it("shows the withheld view when the player's strategy is no longer public", () => {
    const { source: _kept, ...withheld } = botOf();
    expect(new RankedPairing(withheld as BotPage, OWN).show("rival-1", VIEWS)).toBe("withheld");
  });
});
