import { LanguageSet } from "@src/app/sync/progress/language-set";
import { Remembered } from "@src/app/sync/progress/remembered";
import { describe, expect, it } from "vitest";

describe("Remembered", () => {
  it("answers the key, languages and time it was stored with", () => {
    const entry = new Remembered("progress:a@1", new LanguageSet(["python"]), 7);
    expect([entry.key(), entry.languages().sorted(), entry.savedAt()]).toEqual([
      "progress:a@1",
      ["python"],
      7,
    ]);
  });

  it("tells whether it holds every wanted language", () => {
    const entry = new Remembered("k", new LanguageSet(["a", "b"]), 1);
    const answers = [
      entry.holdsAll(new LanguageSet(["a"])),
      entry.holdsAll(new LanguageSet(["c"])),
    ];
    expect(answers).toEqual([true, false]);
  });

  it("is the empty entry when nothing is remembered", () => {
    const absent = Remembered.absent();
    expect([absent.key(), absent.languages().sorted(), absent.savedAt()]).toEqual(["", [], 0]);
  });
});
