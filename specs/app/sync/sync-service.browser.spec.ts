import { Cloud } from "@specs/app/sync/cloud";
import { ManualConnectivity, ManualTimers } from "@specs/app/sync/timing/manual";
import { SignedIn } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { SyncComposition } from "@src/app/sync/composition";
import { DraftSnapshot } from "@src/app/sync/records/versions/draft-snapshot";
import { StatusFeed } from "@src/app/sync/status";
import { AccountId } from "@src/core/identity/account-id";
import { IdentityRejected } from "@src/core/identity/identity-rejected";
import { type Draft, LocalDraft } from "@src/core/storage/draft";
import { LocalStore } from "@src/core/storage/local-store";
import { ProgressBook } from "@src/core/storage/progress";
import { SyncQueue } from "@src/core/storage/sync/queue";
import { describe, expect, it, vi } from "vitest";

const ACCOUNT = "acct-1";
const KEY = "battle:one";
const SECOND = 1000;
const APPEARANCE = {
  seed: 4,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};

function draftOf(source: string, updatedAt: number): Draft {
  return LocalDraft.fresh({ language: "javascript", source }, APPEARANCE, updatedAt).record();
}

async function fixture() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const cloud = new Cloud();
  const timers = new ManualTimers();
  const connectivity = new ManualConnectivity();
  const client = new ApiClient(SignedIn.entering(AccountId.parse("u1")), cloud.fetcher);
  const progress = new ProgressBook(store, vi.fn());
  const status = new StatusFeed();
  const service = new SyncComposition({
    store,
    client,
    progress,
    status,
    timers,
    connectivity,
  }).service();
  return { store, cloud, timers, connectivity, service, status, progress };
}

async function seedRemote(cloud: Cloud, key: string, draft: Draft): Promise<void> {
  const versions = await new DraftSnapshot(draft, []).versions();
  for (const version of versions) {
    cloud.seed(version);
  }
  cloud.seedDraft(
    key,
    versions.map((version) => version.id),
  );
}

async function localSource(store: LocalStore, key: string): Promise<string | undefined> {
  return ((await store.read(key)) as Draft | undefined)?.strategy.source;
}

describe("SyncService import offer", () => {
  it("offers to import local drafts at first sign-in and sends nothing until the player chooses", async () => {
    const { store, cloud, timers, service } = await fixture();
    await store.write(KEY, draftOf("local", 100));
    const pending = await service.start(ACCOUNT);
    await timers.advance(120 * SECOND);
    expect([pending, cloud.requests]).toEqual([true, []]);
  });

  it("uploads every local draft once the player accepts", async () => {
    const { store, cloud, service } = await fixture();
    await store.write(KEY, draftOf("local", 100));
    await store.write("learn:variables:javascript", draftOf("lesson", 100));
    await service.start(ACCOUNT);
    await service.acceptImport();
    await vi.waitFor(() =>
      expect([...cloud.drafts.keys()].sort()).toEqual([KEY, "learn:variables:javascript"]),
    );
  });

  it("uploads nothing and keeps local drafts unchanged when the player declines", async () => {
    const { store, cloud, timers, service } = await fixture();
    await store.write(KEY, draftOf("local", 100));
    await service.start(ACCOUNT);
    await service.declineImport();
    await timers.advance(65 * SECOND);
    expect([cloud.count("PUT"), await localSource(store, KEY)]).toEqual([0, "local"]);
  });

  it("does not offer again after the player declined", async () => {
    const { store, service } = await fixture();
    await store.write(KEY, draftOf("local", 100));
    await service.start(ACCOUNT);
    await service.declineImport();
    service.stop();
    expect(await service.start(ACCOUNT)).toBe(false);
  });

  it("does not offer when there is nothing local", async () => {
    expect(await (await fixture()).service.start(ACCOUNT)).toBe(false);
  });
});

describe("SyncService at sign-in", () => {
  it("pulls remote drafts into the local store", async () => {
    const { store, cloud, service } = await fixture();
    await seedRemote(cloud, KEY, draftOf("remote", 200));
    await service.start(ACCOUNT);
    await vi.waitFor(async () => expect(await localSource(store, KEY)).toBe("remote"));
  });

  it("pulls again every 60 seconds", async () => {
    const { store, cloud, timers, service, status } = await fixture();
    await service.start(ACCOUNT);
    await vi.waitFor(() => expect(status.current().name).toBe("synced"));
    await seedRemote(cloud, KEY, draftOf("later", 300));
    await timers.advance(60 * SECOND);
    await vi.waitFor(async () => expect(await localSource(store, KEY)).toBe("later"));
  });

  it("shows synced once the first pull is done", async () => {
    const { service, status } = await fixture();
    await service.start(ACCOUNT);
    await vi.waitFor(() => expect(status.current().name).toBe("synced"));
  });

  it("ignores remote drafts that fail validation", async () => {
    const { store, cloud, service, status } = await fixture();
    cloud.corruptDrafts.push({ key: KEY, schemaVersion: 99 });
    await service.start(ACCOUNT);
    await vi.waitFor(() => expect(status.current().name).toBe("synced"));
    expect(await store.read(KEY)).toBeUndefined();
  });
});

describe("SyncService after a local change", () => {
  it("sends the change within five seconds", async () => {
    const { store, cloud, timers, service } = await fixture();
    await service.start(ACCOUNT);
    await store.write(KEY, draftOf("edited", 100));
    await service.changed(KEY);
    await timers.advance(5 * SECOND);
    await vi.waitFor(() => expect(cloud.drafts.has(KEY)).toBe(true));
  });

  it("sends a change saved while the import offer waits once the player accepts", async () => {
    const { store, cloud, service } = await fixture();
    await store.write("learn:variables:javascript", draftOf("lesson", 100));
    await service.start(ACCOUNT);
    await store.write(KEY, draftOf("edited", 200));
    const saving = service.changed(KEY);
    await service.acceptImport();
    await saving;
    await vi.waitFor(() => expect(cloud.drafts.has(KEY)).toBe(true));
  });
  it("sends a change saved while the import offer waits once the player declines", async () => {
    const { store, cloud, service } = await fixture();
    await store.write("learn:variables:javascript", draftOf("lesson", 100));
    await service.start(ACCOUNT);
    await store.write(KEY, draftOf("edited", 200));
    const saving = service.changed(KEY);
    await service.declineImport();
    await saving;
    await vi.waitFor(() => expect([...cloud.drafts.keys()]).toEqual([KEY]));
  });
  it("ignores a change made while no one is signed in", async () => {
    const { store, cloud, timers, service } = await fixture();
    await store.write(KEY, draftOf("anonymous", 100));
    await service.changed(KEY);
    await timers.advance(65 * SECOND);
    expect([cloud.requests, await new SyncQueue(store).pending()]).toEqual([[], []]);
  });

  it("refuses a key that is not a draft key", async () => {
    const { service } = await fixture();
    await service.start(ACCOUNT);
    await expect(service.changed("not a key")).rejects.toThrow(RangeError);
  });
});

describe("SyncService failures and offline", () => {
  it("shows failed, keeps local drafts, and recovers by itself", async () => {
    const { store, cloud, timers, service, status } = await fixture();
    await service.start(ACCOUNT);
    await vi.waitFor(() => expect(status.current().name).toBe("synced"));
    await store.write(KEY, draftOf("edited", 100));
    cloud.failing = true;
    await service.changed(KEY);
    await timers.advance(SECOND);
    await vi.waitFor(() => expect(status.current().name).toBe("failed"));
    cloud.failing = false;
    await timers.advance(2 * SECOND);
    await vi.waitFor(() => expect(cloud.drafts.has(KEY)).toBe(true));
    expect([status.current().name, await localSource(store, KEY)]).toEqual(["synced", "edited"]);
  });

  it("queues changes while offline and sends them within five seconds of reconnecting", async () => {
    const { store, cloud, timers, connectivity, service, status } = await fixture();
    connectivity.online = false;
    await service.start(ACCOUNT);
    await store.write(KEY, draftOf("offline edit", 100));
    await service.changed(KEY);
    await timers.advance(65 * SECOND);
    const quiet = [cloud.requests.length, await new SyncQueue(store).pending()];
    connectivity.set(true);
    await timers.advance(5 * SECOND);
    await vi.waitFor(() => expect(cloud.drafts.has(KEY)).toBe(true));
    expect([quiet, status.current().name]).toEqual([[0, [KEY]], "synced"]);
  });

  it("stops syncing when stopped", async () => {
    const { timers, cloud, service, status } = await fixture();
    await service.start(ACCOUNT);
    await vi.waitFor(() => expect(status.current().name).toBe("synced"));
    service.stop();
    cloud.requests.length = 0;
    await timers.advance(180 * SECOND);
    expect(cloud.requests).toEqual([]);
  });
});

describe("SyncService without a signed-in account", () => {
  it("refuses to record an import choice before anyone signed in", async () => {
    const { service } = await fixture();
    await expect(service.acceptImport()).rejects.toThrow(IdentityRejected);
  });
});

const LESSON = { id: "wandering-skeleton", version: 1 };
const LESSON_KEY = "progress:wandering-skeleton@1";
describe("SyncService lesson progress", () => {
  it("offers to import when only lesson progress is local", async () => {
    const { progress, cloud, service } = await fixture();
    await progress.markCompleted(LESSON, "javascript");
    expect([await service.start(ACCOUNT), cloud.requests]).toEqual([true, []]);
  });
  it("uploads local progress once the player accepts the import", async () => {
    const { progress, cloud, service } = await fixture();
    await progress.markCompleted(LESSON, "javascript");
    await service.start(ACCOUNT);
    await service.acceptImport();
    await vi.waitFor(() =>
      expect(cloud.progress.get(LESSON_KEY)?.payload).toEqual({ languages: ["javascript"] }),
    );
  });
  it("sends a completion made after sign-in within five seconds", async () => {
    const { progress, cloud, timers, service } = await fixture();
    await service.start(ACCOUNT);
    await progress.markCompleted(LESSON, "javascript");
    await service.changed(LESSON_KEY);
    await timers.advance(5 * SECOND);
    await vi.waitFor(() => expect(cloud.progress.has(LESSON_KEY)).toBe(true));
  });
  it("pulls completions made on another device at sign-in", async () => {
    const { progress, cloud, service } = await fixture();
    cloud.seedProgress(LESSON_KEY, ["python"], 10);
    await service.start(ACCOUNT);
    await vi.waitFor(async () =>
      expect([...(await progress.completed())]).toEqual(["wandering-skeleton@1:python"]),
    );
  });
});
