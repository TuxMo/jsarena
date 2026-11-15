import { LocalStore } from "@src/core/storage/local-store";
import { SyncQueue } from "@src/core/storage/sync/queue";
import { describe, expect, it } from "vitest";

async function store(): Promise<LocalStore> {
  return LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
}

describe("SyncQueue", () => {
  it("starts empty", async () => {
    expect(await new SyncQueue(await store()).pending()).toEqual([]);
  });

  it("keeps queued keys in the order they were queued", async () => {
    const queue = new SyncQueue(await store());
    await queue.enqueue("battle:one");
    await queue.enqueue("progress:lesson-1@2");
    await queue.enqueue("learn:variables:javascript");
    expect(await queue.pending()).toEqual([
      "battle:one",
      "progress:lesson-1@2",
      "learn:variables:javascript",
    ]);
  });

  it("queues a key once however often it changes", async () => {
    const queue = new SyncQueue(await store());
    await queue.enqueue("battle:one");
    await queue.enqueue("battle:one");
    expect(await queue.pending()).toEqual(["battle:one"]);
  });

  it("survives a reload of the page", async () => {
    const shared = await store();
    await new SyncQueue(shared).enqueue("battle:one");
    expect(await new SyncQueue(shared).pending()).toEqual(["battle:one"]);
  });

  it("queues a key again when it changes after it was sent", async () => {
    const queue = new SyncQueue(await store());
    await queue.enqueue("battle:one");
    await queue.drain(async () => undefined);
    await queue.enqueue("battle:one");
    expect(await queue.pending()).toEqual(["battle:one"]);
  });

  it("does not lose a key when two are queued at the same moment", async () => {
    const queue = new SyncQueue(await store());
    await Promise.all([queue.enqueue("battle:one"), queue.enqueue("battle:two")]);
    expect([...(await queue.pending())].sort()).toEqual(["battle:one", "battle:two"]);
  });

  it("reports a saved queue write as saved", async () => {
    expect(await new SyncQueue(await store()).enqueue("battle:one")).toBe(true);
  });

  it("continues in memory and reports not saved when storage is unavailable", async () => {
    const queue = new SyncQueue(await LocalStore.open({ factory: undefined }));
    const saved = await queue.enqueue("battle:one");
    expect([saved, await queue.pending()]).toEqual([false, ["battle:one"]]);
  });

  it("rejects a key the server would not accept", async () => {
    const queue = new SyncQueue(await store());
    await expect(queue.enqueue("settings")).rejects.toThrow(RangeError);
  });

  it("ignores damaged stored keys", async () => {
    const shared = await store();
    await shared.write("sync:queue", { schemaVersion: 1, keys: ["battle:ok", "bad key", 5] });
    expect(await new SyncQueue(shared).pending()).toEqual(["battle:ok"]);
  });

  it("starts empty when the stored queue has another schema version", async () => {
    const shared = await store();
    await shared.write("sync:queue", { schemaVersion: 0, keys: ["battle:ok"] });
    expect(await new SyncQueue(shared).pending()).toEqual([]);
  });

  it("starts empty when the stored queue is not an object", async () => {
    const shared = await store();
    await shared.write("sync:queue", "damaged");
    expect(await new SyncQueue(shared).pending()).toEqual([]);
  });

  it("starts empty when the stored keys are not a list", async () => {
    const shared = await store();
    await shared.write("sync:queue", { schemaVersion: 1, keys: "battle:one" });
    expect(await new SyncQueue(shared).pending()).toEqual([]);
  });
});
describe("SyncQueue drain", () => {
  it("hands every queued key to the sender and then acknowledges them", async () => {
    const queue = new SyncQueue(await store());
    await queue.enqueue("battle:one");
    await queue.enqueue("battle:two");
    const sent: (readonly string[])[] = [];
    await queue.drain(async (keys) => void sent.push(keys));
    expect([sent, await queue.pending()]).toEqual([[["battle:one", "battle:two"]], []]);
  });
  it("keeps the keys when the sender fails", async () => {
    const queue = new SyncQueue(await store());
    await queue.enqueue("battle:one");
    await expect(queue.drain(() => Promise.reject(new Error("down")))).rejects.toThrow("down");
    expect(await queue.pending()).toEqual(["battle:one"]);
  });
  it("queues a key that changes while its earlier version is being sent", async () => {
    const queue = new SyncQueue(await store());
    await queue.enqueue("battle:one");
    const sending = Promise.withResolvers<void>();
    const drained = queue.drain(() => sending.promise);
    const changed = queue.enqueue("battle:one");
    sending.resolve();
    await Promise.all([drained, changed]);
    expect(await queue.pending()).toEqual(["battle:one"]);
  });
  it("keeps working after a failed drain", async () => {
    const queue = new SyncQueue(await store());
    await queue.enqueue("battle:one");
    await queue.drain(() => Promise.reject(new Error("down"))).catch(() => undefined);
    await queue.drain(async () => undefined);
    expect(await queue.pending()).toEqual([]);
  });
});
