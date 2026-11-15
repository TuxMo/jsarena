import { BattleLocation } from "@src/features/battle/draft/battle-location";
import { describe, expect, it } from "vitest";

describe("BattleLocation", () => {
  it("names the draft from the address", () => {
    expect(new BattleLocation(new URLSearchParams("draft=mine")).draftId()).toBe("mine");
  });

  it("uses the default draft when the address names none", () => {
    expect(new BattleLocation(new URLSearchParams("")).draftId()).toBe("default");
  });

  it("finds the lesson the player came from", () => {
    const location = new BattleLocation(new URLSearchParams("from=blind-hunter"));
    expect(location.fromLesson()?.title).toBe("The Blind Hunter");
  });

  it("finds no lesson when the address names none", () => {
    expect(new BattleLocation(new URLSearchParams("")).fromLesson()).toBeUndefined();
  });
});
