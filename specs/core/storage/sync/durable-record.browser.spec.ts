import { LocalStore } from "@src/core/storage/local-store";
import { DurableRecord } from "@src/core/storage/sync/durable-record";
import { describe, expect, it } from "vitest";

const KEY = "sync:example";

function parseCount(raw: unknown): number | undefined {
  return typeof raw === "number" ? raw : undefined;
}

async function store(): Promise<LocalStore> {
  return LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
}

async function record(shared?: LocalStore): Promise<DurableRecord<number>> {
  const backing = shared ?? (await store());
  return new DurableRecord({ store: backing, key: KEY, parse: parseCount, empty: 0 });
}

describe("DurableRecord", () => {
  it("reads the empty value before anything was written", async () => {
    expect(await (await record()).read()).toBe(0);
  });

  it("reads back a written value after reopening the record", async () => {
    const shared = await store();
    await (await record(shared)).write(7);
    expect(await (await record(shared)).read()).toBe(7);
  });

  it("reports a successful write as saved", async () => {
    expect(await (await record()).write(3)).toBe(true);
  });

  it("reads the empty value when the stored value is damaged", async () => {
    const shared = await store();
    await shared.write(KEY, "damaged");
    expect(await (await record(shared)).read()).toBe(0);
  });

  it("keeps the value in memory and reports not saved when storage is unavailable", async () => {
    const unavailable = await LocalStore.open({ factory: undefined });
    const unsaved = await record(unavailable);
    const saved = await unsaved.write(9);
    expect([saved, await unsaved.read()]).toEqual([false, 9]);
  });

  it("keeps the value in memory when a single write fails", async () => {
    const shared = await store();
    const failing = Object.assign(Object.create(shared), {
      read: shared.read.bind(shared),
      write: () => Promise.resolve(false),
    }) as LocalStore;
    const unsaved = await record(failing);
    await unsaved.write(4);
    expect(await unsaved.read()).toBe(4);
  });

  it("returns to the stored value once a later write succeeds", async () => {
    const shared = await store();
    let failing = true;
    const flaky = Object.assign(Object.create(shared), {
      read: shared.read.bind(shared),
      write: (key: string, value: unknown) =>
        failing ? Promise.resolve(false) : shared.write(key, value),
    }) as LocalStore;
    const unsaved = await record(flaky);
    await unsaved.write(1);
    failing = false;
    await unsaved.write(2);
    expect(await (await record(shared)).read()).toBe(2);
  });
});
