import { LocalStore } from "@src/core/storage/local-store";
import { CompletionKey, ProgressBook } from "@src/core/storage/progress";
import { describe, expect, it, vi } from "vitest";

async function progressBook() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const saved = vi.fn();
  return { progress: new ProgressBook(store, saved), store, saved };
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
    expect((await progress.completed()).has(CompletionKey.of(skeleton, "javascript").value())).toBe(
      true,
    );
  });

  it("keeps each language's completion separate", async () => {
    const { progress } = await progressBook();
    await progress.markCompleted(skeleton, "javascript");
    expect((await progress.completed()).has(CompletionKey.of(skeleton, "python").value())).toBe(
      false,
    );
  });

  it("does not count a lesson completed at an older version", async () => {
    const { progress } = await progressBook();
    await progress.markCompleted(skeleton, "javascript");
    expect(
      (await progress.completed()).has(
        CompletionKey.of({ ...skeleton, version: 2 }, "javascript").value(),
      ),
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

describe("CompletionKey", () => {
  it("joins the lesson ID, version, and language", () => {
    expect(CompletionKey.of({ id: "endless-patrol", version: 3 }, "javascript").value()).toBe(
      "endless-patrol@3:javascript",
    );
  });
});

describe("ProgressBook save notices", () => {
  it("names the lesson version key once a completion is stored", async () => {
    const { progress, saved } = await progressBook();
    await progress.markCompleted(skeleton, "javascript");
    expect(saved).toHaveBeenCalledExactlyOnceWith("progress:wandering-skeleton@1");
  });
  it("stays silent when the completion did not reach storage", async () => {
    const store = await LocalStore.open({ name: "unused", factory: undefined });
    const saved = vi.fn();
    await new ProgressBook(store, saved).markCompleted(skeleton, "javascript");
    expect(saved).not.toHaveBeenCalled();
  });
});
describe("ProgressBook adoption", () => {
  it("adds completions learned elsewhere without losing local ones", async () => {
    const { progress } = await progressBook();
    await progress.markCompleted(skeleton, "javascript");
    await progress.adopt([CompletionKey.of(skeleton, "python").value()]);
    expect([...(await progress.completed())].sort()).toEqual([
      "wandering-skeleton@1:javascript",
      "wandering-skeleton@1:python",
    ]);
  });
  it("does not announce an adopted completion as a local change", async () => {
    const { progress, saved } = await progressBook();
    await progress.adopt([CompletionKey.of(skeleton, "python").value()]);
    expect(saved).not.toHaveBeenCalled();
  });
});
