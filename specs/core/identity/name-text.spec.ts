import { NameText } from "@src/core/identity/name-text";
import { describe, expect, it } from "vitest";

describe("NameText.normalized", () => {
  it("lowercases letters", () => {
    expect(new NameText("Bot_ONE").normalized()).toBe("bot_one");
  });
  it("folds compatibility characters with NFKC after lowercasing", () => {
    expect(new NameText("ＢＯＴ１").normalized()).toBe("bot1");
  });
  it("treats names that differ only in case as the same key", () => {
    expect(new NameText("Alice").normalized()).toBe(new NameText("aLICE").normalized());
  });
  it("lowercases characters that only fold after NFKC", () => {
    expect(new NameText("Ⅷ").normalized()).toBe("viii");
  });
});
describe("NameText", () => {
  it("counts characters rather than UTF-16 units", () => {
    expect(new NameText("😀😀").length()).toBe(2);
  });
  it("detects control characters", () => {
    expect([
      new NameText("a\nb").hasControlCharacter(),
      new NameText("ab").hasControlCharacter(),
    ]).toEqual([true, false]);
  });
});
