import { AppearanceGenerator } from "@src/core/appearance/generator";
import { AppearanceTextures, SvgDataUrl } from "@src/core/renderer/textures";
import { describe, expect, it } from "vitest";

const textures = new AppearanceTextures(
  AppearanceGenerator.CURRENT.generate({ seed: 77, generatorVersion: 1 }),
);

describe("AppearanceTextures.key", () => {
  it("keys the body layer by generator version and seed", () => {
    expect(textures.key("body")).toBe("appearance:1:77:body");
  });

  it("keys each face layer by expression", () => {
    expect(textures.key("focused")).toBe("appearance:1:77:focused");
  });
});

describe("AppearanceTextures.layers", () => {
  it("keys one body and five face drawings", () => {
    expect([...textures.layers().keys()]).toEqual([
      "appearance:1:77:body",
      "appearance:1:77:neutral",
      "appearance:1:77:focused",
      "appearance:1:77:confused",
      "appearance:1:77:stunned",
      "appearance:1:77:joyful",
    ]);
  });
  it("draws each layer as an SVG document", () => {
    expect([...textures.layers().values()].every((svg) => svg.startsWith("<svg "))).toBe(true);
  });
});
describe("SvgDataUrl", () => {
  it("encodes SVG markup as a data URL", () => {
    expect(new SvgDataUrl('<svg a="1"/>').text()).toBe(
      "data:image/svg+xml;charset=utf-8,%3Csvg%20a%3D%221%22%2F%3E",
    );
  });
});
