import { fakeIndexedDB } from "@specs/helpers/platform/fake-indexeddb";
import { LocalStore } from "@src/core/storage/local-store";
import { describe, expect, it, vi } from "vitest";

function uniqueName(): string {
  return `jsarena-spec-${crypto.randomUUID()}`;
}

describe("LocalStore with IndexedDB", () => {
  it("reports itself available", async () => {
    expect((await LocalStore.open({ name: uniqueName() })).isAvailable()).toBe(true);
  });

  it("opens the browser's IndexedDB under the default name when given no options", async () => {
    expect((await LocalStore.open()).isAvailable()).toBe(true);
  });

  it("reads back what it wrote", async () => {
    const store = await LocalStore.open({ name: uniqueName() });
    await store.write("draft", { source: "code" });
    expect(await store.read("draft")).toEqual({ source: "code" });
  });

  it("confirms a successful write", async () => {
    expect(await (await LocalStore.open({ name: uniqueName() })).write("key", 1)).toBe(true);
  });

  it("reads nothing for a key that was never written", async () => {
    expect(await (await LocalStore.open({ name: uniqueName() })).read("missing")).toBeUndefined();
  });

  it("keeps records across separate opens of the same database", async () => {
    const name = uniqueName();
    await (await LocalStore.open({ name })).write("progress", ["wandering-skeleton"]);
    expect(await (await LocalStore.open({ name })).read("progress")).toEqual([
      "wandering-skeleton",
    ]);
  });

  it("overwrites an existing record", async () => {
    const store = await LocalStore.open({ name: uniqueName() });
    await store.write("settings", { motion: "full" });
    await store.write("settings", { motion: "reduced" });
    expect(await store.read("settings")).toEqual({ motion: "reduced" });
  });

  it("lists every key it holds", async () => {
    const store = await LocalStore.open({ name: uniqueName() });
    await store.write("battle:one", 1);
    await store.write("learn:two:javascript", 2);
    expect([...(await store.keys())].sort()).toEqual(["battle:one", "learn:two:javascript"]);
  });
  it("reports a write that cannot be stored as unsaved", async () => {
    const store = await LocalStore.open({ name: uniqueName() });
    expect(await store.write("bad", () => "functions cannot be cloned")).toBe(false);
  });
});

describe("LocalStore without IndexedDB", () => {
  it("reports itself unavailable when the browser offers no IndexedDB", async () => {
    expect((await LocalStore.open({ name: uniqueName(), factory: undefined })).isAvailable()).toBe(
      false,
    );
  });

  it("reads nothing and saves nothing when unavailable", async () => {
    const store = await LocalStore.open({ name: uniqueName(), factory: undefined });
    expect([await store.write("draft", 1), await store.read("draft")]).toEqual([false, undefined]);
  });

  it("lists no keys when unavailable, when its connection is closing, or when listing fails", async () => {
    const unavailable = await LocalStore.open({ factory: undefined });
    const closing = await LocalStore.open({
      factory: fakeIndexedDB("throw-on-transaction").factory,
    });
    const silent = await LocalStore.open({ factory: fakeIndexedDB().factory });
    expect([await unavailable.keys(), await closing.keys(), await silent.keys()]).toEqual([
      [],
      [],
      [],
    ]);
  });
  it("is unavailable when the database refuses to open", async () => {
    const name = uniqueName();
    await new Promise<void>((resolve) => {
      const request = indexedDB.open(name, 5);
      request.onsuccess = () => {
        request.result.close();
        resolve();
      };
    });
    expect((await LocalStore.open({ name })).isAvailable()).toBe(false);
  });
  it("reports a write as unsaved when its transaction is aborted after the request succeeds", async () => {
    const store = await LocalStore.open({ factory: fakeIndexedDB("abort-writes").factory });
    expect(await store.write("key", 1)).toBe(false);
  });

  it("reports a write as unsaved when its transaction fails", async () => {
    const store = await LocalStore.open({ factory: fakeIndexedDB("fail-writes").factory });
    expect(await store.write("key", 1)).toBe(false);
  });

  it("is unavailable when opening storage throws, instead of failing to start", async () => {
    const store = await LocalStore.open({ factory: fakeIndexedDB("throw-on-open").factory });
    expect(store.isAvailable()).toBe(false);
  });

  it("is unavailable when another tab blocks opening storage, instead of never starting", async () => {
    const store = await LocalStore.open({ factory: fakeIndexedDB("block-open").factory });
    expect(store.isAvailable()).toBe(false);
  });

  it("closes a connection that opens only after it was reported blocked", async () => {
    const fake = fakeIndexedDB("block-then-open");
    const store = await LocalStore.open({ factory: fake.factory });
    await vi.waitFor(() => expect(fake.database.closed).toBe(true));
    expect(store.isAvailable()).toBe(false);
  });

  it("reads nothing and saves nothing when its connection is closing", async () => {
    const store = await LocalStore.open({ factory: fakeIndexedDB("throw-on-transaction").factory });
    expect([await store.read("key"), await store.write("key", 1)]).toEqual([undefined, false]);
  });

  it("closes its connection when another tab upgrades the database", async () => {
    const fake = fakeIndexedDB();
    await LocalStore.open({ factory: fake.factory });
    fake.database.onversionchange?.();
    expect(fake.database.closed).toBe(true);
  });
  it("is unavailable when the browser blocks access to IndexedDB itself", async () => {
    const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      get: () => {
        throw new DOMException("Storage is blocked.", "SecurityError");
      },
    });
    try {
      expect((await LocalStore.open()).isAvailable()).toBe(false);
    } finally {
      Object.defineProperty(globalThis, "indexedDB", original as PropertyDescriptor);
    }
  });
});
