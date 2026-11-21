import { CompletedLessons } from "@src/core/storage/completed-lessons";
import { LocalStore } from "@src/core/storage/local-store";
import { ProgressSchema } from "@src/core/versions/progress-entry";
import { describe, expect, it } from "vitest";

async function completedLessons() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  return { completed: new CompletedLessons(store), store };
}

describe("CompletedLessons", () => {
  it("starts with nothing completed", async () => {
    const { completed } = await completedLessons();
    expect([...(await completed.read())]).toEqual([]);
  });

  it("keeps every key adopted at the same moment", async () => {
    const { completed } = await completedLessons();
    await Promise.all([
      completed.adopt(["first@1:javascript"]),
      completed.adopt(["second@1:javascript"]),
    ]);
    expect([...(await completed.read())].sort()).toEqual([
      "first@1:javascript",
      "second@1:javascript",
    ]);
  });

  it("ignores a damaged record", async () => {
    const { completed, store } = await completedLessons();
    await store.write("progress", { schemaVersion: 2, completed: [7] });
    expect((await completed.read()).size).toBe(0);
  });

  it("keeps only text completion keys from each track", async () => {
    const { completed, store } = await completedLessons();
    await store.write("progress", {
      schemaVersion: ProgressSchema.CURRENT.version(),
      completed: { js: ["wandering-skeleton@1:javascript", 7], algo: null },
    });
    expect([...(await completed.read())]).toEqual(["wandering-skeleton@1:javascript"]);
  });

  it("groups adopted completion keys by their lesson track", async () => {
    const { completed } = await completedLessons();
    await completed.adopt(["wandering-skeleton@1:javascript", "blind-hunter@1:javascript"]);
    const tracks = await completed.completedByTrack();
    expect([...tracks.keys()].sort()).toEqual(["algo", "js"]);
  });
});
