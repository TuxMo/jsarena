import { AppearanceGenerator } from "@src/core/appearance/generator";
import { LookDescriber } from "@src/core/ui/text/look";
import { describe, expect, it } from "vitest";

describe("LookDescriber", () => {
  const base = AppearanceGenerator.CURRENT.generate(AppearanceGenerator.CURRENT.create(1));

  it("describes palette, silhouette, eyes, and mouth", () => {
    expect(
      new LookDescriber({
        ...base,
        paletteId: "bog",
        silhouette: "imp",
        eyes: "tall",
        mouth: "fangs",
        accessory: "none",
      }).text(),
    ).toBe("a bog-green imp with tall eyes and a fanged mouth");
  });

  it("mentions an accessory when there is one", () => {
    expect(
      new LookDescriber({
        ...base,
        paletteId: "bone",
        silhouette: "skeleton",
        eyes: "hollow",
        mouth: "teeth",
        accessory: "hat",
      }).text(),
    ).toBe("a bone-white skeleton with hollow eyes and a toothy mouth, wearing a witch hat");
  });

  it("says when a monster is shown with a stand-in look", () => {
    expect(
      new LookDescriber(
        AppearanceGenerator.CURRENT.generate({
          seed: 1,
          generatorVersion: 42,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        }),
      ).text(),
    ).toBe("a stand-in look, because this monster was made by a different version of JS Arena");
  });
});
