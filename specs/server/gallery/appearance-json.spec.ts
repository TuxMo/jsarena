import { AppearanceJson } from "@src/server/gallery/appearance-json";
import { describe, expect, it } from "vitest";

const APPEARANCE = {
  seed: 7,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};

describe("AppearanceJson", () => {
  it("writes an appearance as JSON text", () => {
    expect(AppearanceJson.of(APPEARANCE).value()).toBe(JSON.stringify(APPEARANCE));
  });

  it("reads the appearance back from stored text", () => {
    expect(new AppearanceJson(JSON.stringify(APPEARANCE)).appearance()).toEqual(APPEARANCE);
  });
});
