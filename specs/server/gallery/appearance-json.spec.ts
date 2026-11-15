import { AppearanceJson } from "@src/server/gallery/appearance-json";
import { describe, expect, it } from "vitest";

const APPEARANCE = { seed: 7, generatorVersion: 1 };

describe("AppearanceJson", () => {
  it("writes an appearance as JSON text", () => {
    expect(AppearanceJson.of(APPEARANCE).value()).toBe('{"seed":7,"generatorVersion":1}');
  });

  it("reads the appearance back from stored text", () => {
    expect(new AppearanceJson('{"seed":7,"generatorVersion":1}').appearance()).toEqual(APPEARANCE);
  });
});
