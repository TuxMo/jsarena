import { Cloud } from "@specs/app/sync/cloud";
import { SignedIn } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { LocalProgress } from "@src/app/sync/progress/local-progress";
import { ProgressSync } from "@src/app/sync/progress/progress-sync";
import { RemoteProgress } from "@src/app/sync/progress/remote-progress";
import { AccountId } from "@src/core/identity/account-id";
import { LocalStore } from "@src/core/storage/local-store";
import { ProgressBook } from "@src/core/storage/progress";
import { describe, expect, it, vi } from "vitest";

const ONE = { id: "one", version: 1 };
const KEY = "progress:one@1";

async function device(cloud: Cloud, now: number) {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const book = new ProgressBook(store, vi.fn());
  const client = new ApiClient(SignedIn.entering(AccountId.parse("u1")), cloud.fetcher);
  const sync = new ProgressSync(new LocalProgress(book), new RemoteProgress(client, () => now));
  return { book, sync };
}

describe("ProgressSync push", () => {
  it("sends the languages completed for a lesson version", async () => {
    const cloud = new Cloud();
    const { book, sync } = await device(cloud, 100);
    await book.markCompleted(ONE, "javascript");
    await sync.push([KEY]);
    expect(cloud.progress.get(KEY)).toMatchObject({
      payload: { languages: ["javascript"] },
      savedAt: 100,
    });
  });
  it("sends nothing for a lesson version with no completion anywhere", async () => {
    const cloud = new Cloud();
    const { sync } = await device(cloud, 100);
    await sync.push([KEY]);
    expect(cloud.count("PUT")).toBe(0);
  });
  it("sends nothing when the cloud already holds every completion", async () => {
    const cloud = new Cloud();
    cloud.seedProgress(KEY, ["javascript"], 50);
    const { book, sync } = await device(cloud, 100);
    await book.markCompleted(ONE, "javascript");
    await sync.pull();
    expect(cloud.count("PUT")).toBe(0);
  });
  it("keeps a completion the cloud lacks when another device wrote a newer entry", async () => {
    const cloud = new Cloud();
    cloud.seedProgress(KEY, ["python"], 9000);
    const { book, sync } = await device(cloud, 100);
    await book.markCompleted(ONE, "javascript");
    await sync.push([KEY]);
    expect([cloud.progress.get(KEY)?.payload, [...(await book.completed())].sort()]).toEqual([
      { languages: ["javascript", "python"] },
      ["one@1:javascript", "one@1:python"],
    ]);
  });
});

describe("ProgressSync pull", () => {
  it("adopts completions made on another device", async () => {
    const cloud = new Cloud();
    cloud.seedProgress(KEY, ["javascript"], 50);
    const { book, sync } = await device(cloud, 100);
    await sync.pull();
    expect([...(await book.completed())]).toEqual(["one@1:javascript"]);
  });
  it("uploads local completions the cloud lacks with a newer stamp", async () => {
    const cloud = new Cloud();
    cloud.seedProgress(KEY, ["javascript"], 5000);
    const { book, sync } = await device(cloud, 100);
    await book.markCompleted(ONE, "python");
    await sync.pull();
    expect(cloud.progress.get(KEY)).toMatchObject({
      payload: { languages: ["javascript", "python"] },
      savedAt: 5001,
    });
  });
  it("leaves an unreadable stored entry alone", async () => {
    const cloud = new Cloud();
    cloud.seedPayload(KEY, { languages: 5 }, 50);
    const { book, sync } = await device(cloud, 100);
    await book.markCompleted(ONE, "javascript");
    await sync.pull();
    expect([cloud.count("PUT"), [...(await book.completed())]]).toEqual([0, ["one@1:javascript"]]);
  });
  it("fails and keeps local completions when the cloud refuses", async () => {
    const cloud = new Cloud();
    const { book, sync } = await device(cloud, 100);
    await book.markCompleted(ONE, "javascript");
    cloud.failing = true;
    await expect(sync.pull()).rejects.toMatchObject({ failure: { code: "db.failed" } });
    expect([...(await book.completed())]).toEqual(["one@1:javascript"]);
  });
});

describe("ProgressSync across devices", () => {
  it("brings two devices that completed different languages to the same set", async () => {
    const cloud = new Cloud();
    const first = await device(cloud, 100);
    const second = await device(cloud, 200);
    await first.book.markCompleted(ONE, "javascript");
    await second.book.markCompleted(ONE, "python");
    await first.sync.push([KEY]);
    await second.sync.pull();
    await first.sync.pull();
    expect([...(await first.book.completed())].sort()).toEqual(
      [...(await second.book.completed())].sort(),
    );
    expect((await first.book.completed()).size).toBe(2);
  });
});
describe("ProgressSync keys", () => {
  it("ignores keys that belong to drafts", async () => {
    const cloud = new Cloud();
    const { book, sync } = await device(cloud, 100);
    await book.markCompleted(ONE, "javascript");
    await sync.push(["battle:one"]);
    expect(cloud.count("PUT")).toBe(0);
  });
});
