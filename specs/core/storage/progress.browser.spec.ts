import { LocalStore } from "@src/core/storage/local-store";
import { completionKey, ProgressBook } from "@src/core/storage/progress";
import { describe, expect, it } from "vitest";

async function progressBook(): Promise<{ progress: ProgressBook; store: LocalStore }> {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  return { progress: new ProgressBook(store), store };
}

const skeleton = { id: "wandering-skeleton", version: 1 };

describe("ProgressBook", () => {
  it("starts with nothing completed", async () => {
    const { progress } = await progressBook();
    expect([...(await progress.completed())]).toEqual([]);
  });

  it("remembers a lesson version completed in a language", async () => {
    const { progress } = await progressBook();
    await progress.markCompleted(skeleton, "javascript");
    expect((await progress.completed()).has(completionKey(skeleton, "javascript"))).toBe(true);
  });

  it("keeps each language's completion separate", async () => {
    const { progress } = await progressBook();
    await progress.markCompleted(skeleton, "javascript");
    expect((await progress.completed()).has(completionKey(skeleton, "python"))).toBe(false);
  });

  it("does not count a lesson completed at an older version", async () => {
    const { progress } = await progressBook();
    await progress.markCompleted(skeleton, "javascript");
    expect(
      (await progress.completed()).has(completionKey({ ...skeleton, version: 2 }, "javascript")),
    ).toBe(false);
  });

  it("keeps every lesson when completions are recorded at the same moment", async () => {
    const { progress } = await progressBook();
    await Promise.all([
      progress.markCompleted(skeleton, "javascript"),
      progress.markCompleted({ id: "blind-hunter", version: 1 }, "javascript"),
    ]);
    expect((await progress.completed()).size).toBe(2);
  });

  it("records each lesson once", async () => {
    const { progress } = await progressBook();
    await progress.markCompleted({ id: "blind-hunter", version: 1 }, "javascript");
    await progress.markCompleted({ id: "blind-hunter", version: 1 }, "javascript");
    expect((await progress.completed()).size).toBe(1);
  });

  it("ignores damaged progress records", async () => {
    const { progress, store } = await progressBook();
    await store.write("progress", { schemaVersion: 2, completed: [7] });
    expect((await progress.completed()).size).toBe(0);
  });

  it("ignores progress recorded before completions named their language", async () => {
    const { progress, store } = await progressBook();
    await store.write("progress", { schemaVersion: 1, completed: ["wandering-skeleton@1"] });
    expect((await progress.completed()).size).toBe(0);
  });
});

describe("completionKey", () => {
  it("joins the lesson ID, version, and language", () => {
    expect(completionKey({ id: "endless-patrol", version: 3 }, "javascript")).toBe(
      "endless-patrol@3:javascript",
    );
  });
});
