import { BattleLink, DraftLink } from "@src/app/routes/battle-link";
import { describe, expect, it } from "vitest";

describe("BattleLink", () => {
  it("links to a battle draft and the lesson it came from", () => {
    expect(new BattleLink("abc", "endless-patrol").path()).toBe(
      "/battle?draft=abc&from=endless-patrol",
    );
  });
  it("encodes values that are not safe in a URL", () => {
    expect(new BattleLink("a b", "x&y").path()).toBe("/battle?draft=a+b&from=x%26y");
  });
});

describe("DraftLink", () => {
  it("links to a battle draft with no lesson", () => {
    expect(new DraftLink("abc").path()).toBe("/battle?draft=abc");
  });
});
