import { PASSED_CRYPT, specFixtureResult } from "@specs/helpers/game/lessons";
import { FixtureLabels } from "@src/features/learn/fixtures/fixture-labels";
import { describe, expect, it } from "vitest";

const base = specFixtureResult(PASSED_CRYPT);
const withBat = {
  ...base,
  replay: {
    ...base.replay,
    combatants: [
      ...base.replay.combatants,
      {
        actorId: "bat",
        role: "dummy" as const,
        appearance: {
          seed: 2,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        name: "Bat",
      },
      {
        actorId: "ghost",
        role: "dummy" as const,
        appearance: {
          seed: 3,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
      },
    ],
  },
};
describe("FixtureLabels", () => {
  it("calls the hero You", () => {
    expect(new FixtureLabels(base).map().get("hero")).toBe("You");
  });
  it("calls a practice dummy by its name, or its id when it has none", () => {
    const labels = new FixtureLabels(withBat).map();
    expect([labels.get("bat"), labels.get("ghost")]).toEqual(["Bat", "ghost"]);
  });
  it("uses an unknown actor's id as its event-log name", () => {
    expect(new FixtureLabels(base).nameOf("unknown")).toBe("unknown");
  });
});
