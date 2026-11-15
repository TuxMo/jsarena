import { Palette } from "@src/core/appearance/palette";
import { describe, expect, it } from "vitest";

describe("Palette", () => {
  it("exposes the colours of the bone palette", () => {
    expect([
      Palette.BONE.body(),
      Palette.BONE.shade(),
      Palette.BONE.outline(),
      Palette.BONE.accent(),
    ]).toEqual(["#e8e2cf", "#b9b29b", "#1b1726", "#7c5cff"]);
  });
  it("shares one white highlight across palettes", () => {
    expect([Palette.BONE.highlight(), Palette.EMBER.highlight()]).toEqual(["#ffffff", "#ffffff"]);
  });
});
