import { Completions } from "@src/app/sync/progress/completions";
import { describe, expect, it } from "vitest";

const COMPLETED = [
  "wandering-skeleton@1:javascript",
  "wandering-skeleton@1:python",
  "endless-patrol@2:javascript",
  "broken",
  "bad id@1:javascript",
];
describe("Completions lessonKeys", () => {
  it("names each completed lesson version once, in order", () => {
    expect(new Completions(COMPLETED).lessonKeys()).toEqual([
      "progress:endless-patrol@2",
      "progress:wandering-skeleton@1",
    ]);
  });
  it("names nothing when nothing is completed", () => {
    expect(new Completions([]).lessonKeys()).toEqual([]);
  });
});
describe("Completions languagesFor", () => {
  it("collects the languages completed for one lesson version", () => {
    const languages = new Completions(COMPLETED).languagesFor("progress:wandering-skeleton@1");
    expect(languages.sorted()).toEqual(["javascript", "python"]);
  });
  it("keeps other lesson versions out", () => {
    expect(new Completions(COMPLETED).languagesFor("progress:endless-patrol@1").sorted()).toEqual(
      [],
    );
  });
});
