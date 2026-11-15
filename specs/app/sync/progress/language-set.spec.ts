import { LanguageSet } from "@src/app/sync/progress/language-set";
import { describe, expect, it } from "vitest";

describe("LanguageSet completionKeys", () => {
  it("turns a lesson version and its languages back into local completion keys", () => {
    const languages = new LanguageSet(["javascript", "python"]);
    expect(languages.completionKeys("progress:endless-patrol@2")).toEqual([
      "endless-patrol@2:javascript",
      "endless-patrol@2:python",
    ]);
  });
});
describe("LanguageSet unite and holdsAll", () => {
  it("joins two language sets", () => {
    expect(new LanguageSet(["a"]).unite(new LanguageSet(["b", "a"])).sorted()).toEqual(["a", "b"]);
  });
  it("sees a set that holds every wanted language", () => {
    expect(new LanguageSet(["a", "b"]).holdsAll(new LanguageSet(["a"]))).toBe(true);
  });
  it("sees a set that lacks a wanted language", () => {
    expect(new LanguageSet(["a"]).holdsAll(new LanguageSet(["a", "b"]))).toBe(false);
  });
});
