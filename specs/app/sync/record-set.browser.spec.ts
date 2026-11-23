import { Cloud } from "@specs/app/sync/cloud";
import { SignedIn } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { RecordSet } from "@src/app/sync/record-set";
import { DraftSync } from "@src/app/sync/records/draft-sync";
import { LocalDrafts } from "@src/app/sync/records/local-drafts";
import { LocalRecords } from "@src/app/sync/records/local-records";
import { SyncRemote } from "@src/app/sync/records/remote";
import { VersionLedger } from "@src/app/sync/records/versions/version-ledger";
import { AccountId } from "@src/core/identity/account-id";
import { LocalDraft } from "@src/core/storage/draft";
import { LocalStore } from "@src/core/storage/local-store";
import { SyncQueue } from "@src/core/storage/sync/queue";
import { describe, expect, it, vi } from "vitest";

const KEY = "battle:one";
const APPEARANCE = {
  seed: 1,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
async function fixture() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const cloud = new Cloud();
  const client = new ApiClient(SignedIn.entering(AccountId.parse("u1")), cloud.fetcher);
  const drafts = new LocalDrafts(store);
  const records = new LocalRecords(drafts, new VersionLedger(store));
  const queue = new SyncQueue(store);
  const runner = new RecordSet([new DraftSync(records, new SyncRemote(client))], queue);
  return { cloud, drafts, queue, runner };
}
async function parts() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const drafts = {
    push: vi.fn(async () => undefined),
    pull: vi.fn(async () => undefined),
    keys: vi.fn(async () => ["battle:one"]),
  };
  const progress = {
    push: vi.fn(async () => undefined),
    pull: vi.fn(async () => undefined),
    keys: vi.fn(async () => ["progress:one@1"]),
  };
  return { drafts, progress, sync: new RecordSet([drafts, progress], new SyncQueue(store)) };
}
describe("RecordSet", () => {
  it("pushes queued keys and then empties the queue", async () => {
    const { cloud, drafts, queue, runner } = await fixture();
    await drafts.write(
      KEY,
      LocalDraft.fresh({ language: "javascript", source: "a" }, APPEARANCE, 5).record(),
    );
    await runner.track(KEY);
    await runner.push();
    expect([cloud.drafts.has(KEY), await queue.pending()]).toEqual([true, []]);
  });
  it("keeps the queue when a push fails", async () => {
    const { cloud, drafts, queue, runner } = await fixture();
    await drafts.write(
      KEY,
      LocalDraft.fresh({ language: "javascript", source: "a" }, APPEARANCE, 5).record(),
    );
    await runner.track(KEY);
    cloud.failing = true;
    await expect(runner.push()).rejects.toThrow();
    expect(await queue.pending()).toEqual([KEY]);
  });
  it("pulls remote drafts into the local store", async () => {
    const { cloud, drafts, runner } = await fixture();
    await drafts.write(
      KEY,
      LocalDraft.fresh({ language: "javascript", source: "a" }, APPEARANCE, 5).record(),
    );
    await runner.track(KEY);
    await runner.push();
    cloud.requests.length = 0;
    await runner.pull();
    expect(cloud.requests).toEqual(["GET /api/sync/drafts"]);
  });
  it("tracks several keys at once", async () => {
    const { queue, runner } = await fixture();
    await runner.trackAll(["battle:one", "battle:two"]);
    expect(await queue.pending()).toEqual(["battle:one", "battle:two"]);
  });
  it("lists the keys of the local drafts", async () => {
    const { drafts, runner } = await fixture();
    await drafts.write(
      KEY,
      LocalDraft.fresh({ language: "javascript", source: "a" }, APPEARANCE, 5).record(),
    );
    expect(await runner.keys()).toEqual([KEY]);
  });
  it("pulls drafts and progress", async () => {
    const { drafts, progress, sync } = await parts();
    await sync.pull();
    expect([drafts.pull.mock.calls.length, progress.pull.mock.calls.length]).toEqual([1, 1]);
  });
  it("stops at the first part that fails", async () => {
    const { drafts, progress, sync } = await parts();
    drafts.pull.mockRejectedValueOnce(new Error("down"));
    await expect(sync.pull()).rejects.toThrow("down");
    expect(progress.pull).not.toHaveBeenCalled();
  });
  it("lists the draft keys and then the lesson keys", async () => {
    expect(await (await parts()).sync.keys()).toEqual(["battle:one", "progress:one@1"]);
  });
});
