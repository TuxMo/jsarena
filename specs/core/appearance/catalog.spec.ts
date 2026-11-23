import { GeneratorVersion } from "@src/core/appearance/catalog";
import { Palettes } from "@src/core/appearance/palette";
import { Silhouettes } from "@src/core/appearance/silhouette";
import { describe, expect, it } from "vitest";

describe("palettes", () => {
  it("finds the palette named by the appearance", () => {
    expect(Palettes.ALL.find("bog").name).toBe("bog");
  });
});
describe("catalog", () => {
  it("offers six palettes with distinct IDs", () => {
    expect(new Set(Palettes.ALL.names()).size).toBe(6);
  });
  it("lets every silhouette go without an accessory", () => {
    expect(
      Silhouettes.ALL.names().every((name) =>
        Silhouettes.ALL.find(name).accessories().includes("none"),
      ),
    ).toBe(true);
  });
  it("keeps horns off the skeleton and ghost, whose crowns are too close to the edge", () => {
    expect([
      Silhouettes.ALL.find("skeleton").accessories().includes("horns"),
      Silhouettes.ALL.find("ghost").accessories().includes("horns"),
    ]).toEqual([false, false]);
  });
  it("recognises only the current generator version", () => {
    expect([GeneratorVersion.CURRENT.matches(1), GeneratorVersion.CURRENT.matches(2)]).toEqual([
      false,
      true,
    ]);
  });
});
