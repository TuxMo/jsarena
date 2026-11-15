import { LanguageSet } from "@src/app/sync/progress/language-set";
import { LocalProgress } from "@src/app/sync/progress/local-progress";
import { LocalStore } from "@src/core/storage/local-store";
import { ProgressBook } from "@src/core/storage/progress";
import { describe, expect, it, vi } from "vitest";

async function fixture() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const saved = vi.fn();
  const book = new ProgressBook(store, saved);
  return { book, saved, local: new LocalProgress(book) };
}

describe("LocalProgress", () => {
  it("names every lesson version with a completion", async () => {
    const { book, local } = await fixture();
    await book.markCompleted({ id: "one", version: 1 }, "javascript");
    await book.markCompleted({ id: "two", version: 3 }, "python");
    expect(await local.keys()).toEqual(["progress:one@1", "progress:two@3"]);
  });
  it("lists the languages completed for one lesson version", async () => {
    const { book, local } = await fixture();
    await book.markCompleted({ id: "one", version: 1 }, "javascript");
    expect((await local.languages("progress:one@1")).sorted()).toEqual(["javascript"]);
  });
  it("adopts languages completed elsewhere without announcing a local change", async () => {
    const { local, saved } = await fixture();
    await local.adopt("progress:one@1", new LanguageSet(["javascript", "python"]));
    expect([(await local.languages("progress:one@1")).sorted(), saved.mock.calls]).toEqual([
      ["javascript", "python"],
      [],
    ]);
  });
});
