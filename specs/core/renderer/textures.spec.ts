import { generateAppearance } from "@src/core/appearance/generator";
import { svgDataUrl, textureKey } from "@src/core/renderer/textures";
import { describe, expect, it } from "vitest";

const appearance = generateAppearance({ seed: 77, generatorVersion: 1 });

describe("textureKey", () => {
  it("keys the body layer by generator version and seed", () => {
    expect(textureKey(appearance, "body")).toBe("appearance:1:77:body");
  });

  it("keys each face layer by expression", () => {
    expect(textureKey(appearance, "focused")).toBe("appearance:1:77:focused");
  });
});

describe("svgDataUrl", () => {
  it("encodes SVG markup as a data URL", () => {
    expect(svgDataUrl('<svg a="1"/>')).toBe(
      "data:image/svg+xml;charset=utf-8,%3Csvg%20a%3D%221%22%2F%3E",
    );
  });
});
