import { EyeDrawings } from "@src/core/appearance/face/eyes";
import { Palette } from "@src/core/appearance/palette";
import { describe, expect, it } from "vitest";

const center = { x: 20, y: 24 };
describe("EyeDrawings", () => {
  it("draws a round eye with a glint", () => {
    expect(EyeDrawings.ALL.draw("round", center, Palette.BONE).text()).toBe(
      '<circle cx="20" cy="24" r="4" fill="#1b1726"/><circle cx="21.5" cy="22.5" r="1.2" fill="#ffffff"/>',
    );
  });
  it("draws a tall eye with a glint", () => {
    expect(EyeDrawings.ALL.draw("tall", center, Palette.BONE).text()).toBe(
      '<ellipse cx="20" cy="24" rx="3" ry="5" fill="#1b1726"/><circle cx="21" cy="22" r="1.2" fill="#ffffff"/>',
    );
  });
  it("draws a hollow eye with an accent pupil", () => {
    expect(EyeDrawings.ALL.draw("hollow", center, Palette.BONE).text()).toBe(
      '<circle cx="20" cy="24" r="5" fill="#1b1726"/><circle cx="20" cy="24" r="1.5" fill="#7c5cff"/>',
    );
  });
});
