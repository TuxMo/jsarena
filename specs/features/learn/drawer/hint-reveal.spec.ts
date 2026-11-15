import { HintReveal } from "@src/features/learn/drawer/hint-reveal";
import { describe, expect, it } from "vitest";

const HINTS = ["one", "two"];
describe("HintReveal", () => {
  it("shows no hint at first", () => {
    expect(HintReveal.NONE.visible(HINTS)).toEqual([]);
  });
  it("shows one more hint each time", () => {
    expect(HintReveal.NONE.next().next().visible(HINTS)).toEqual(["one", "two"]);
  });
  it("is exhausted once every hint is shown", () => {
    expect([
      HintReveal.NONE.next().isExhausted(HINTS),
      HintReveal.NONE.next().next().isExhausted(HINTS),
    ]).toEqual([false, true]);
  });
});
