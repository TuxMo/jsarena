import { Cloud } from "@specs/app/sync/cloud";
import { SignedIn } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { LanguageSet } from "@src/app/sync/progress/language-set";
import { RemoteProgress } from "@src/app/sync/progress/remote-progress";
import { SyncFailure } from "@src/app/sync/records/sync-failure";
import { AccountId } from "@src/core/identity/account-id";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const KEY = "progress:one@1";

function remoteOver(cloud: Cloud, now = 1000): RemoteProgress {
  return new RemoteProgress(
    new ApiClient(SignedIn.entering(AccountId.parse("u1")), cloud.fetcher),
    () => now,
  );
}

describe("RemoteProgress entries", () => {
  it("reads every page of stored progress", async () => {
    const cloud = new Cloud();
    cloud.pageSize = 1;
    cloud.seedProgress("progress:a@1", ["javascript"], 5);
    cloud.seedProgress("progress:b@1", ["python"], 6);
    const entries = await remoteOver(cloud).entries();
    expect(
      entries.map((entry) => [entry.key(), entry.languages().sorted(), entry.savedAt()]),
    ).toEqual([
      ["progress:a@1", ["javascript"], 5],
      ["progress:b@1", ["python"], 6],
    ]);
  });
  it("skips stored progress that fails validation and keeps the valid entries", async () => {
    const cloud = new Cloud();
    cloud.seedProgress("progress:a@1", ["javascript"], 5);
    cloud.corruptProgress.push({ key: "progress:x@1", schemaVersion: 99 }, "text");
    cloud.seedPayload("progress:c@1", { languages: "nope" }, 1);
    const entries = await remoteOver(cloud).entries();
    expect(entries.map((entry) => entry.key())).toEqual(["progress:a@1"]);
  });
  it("fails with the server's reason when the listing is refused", async () => {
    const cloud = new Cloud();
    cloud.failing = true;
    await expect(remoteOver(cloud).entries()).rejects.toBeInstanceOf(SyncFailure);
  });
});

describe("RemoteProgress put", () => {
  it("stores the languages stamped with the current time", async () => {
    const cloud = new Cloud();
    const stored = await remoteOver(cloud, 1000).put(KEY, new LanguageSet(["javascript"]), 0);
    expect([stored?.savedAt(), cloud.progress.get(KEY)?.payload]).toEqual([
      1000,
      { languages: ["javascript"] },
    ]);
  });
  it("stamps after a stored entry even when the clock is behind it", async () => {
    const cloud = new Cloud();
    const stored = await remoteOver(cloud, 10).put(KEY, new LanguageSet(["javascript"]), 500);
    expect(stored?.savedAt()).toBe(501);
  });
  it("returns what the server kept when it already holds a newer entry", async () => {
    const cloud = new Cloud();
    cloud.seedProgress(KEY, ["python"], 9000);
    const stored = await remoteOver(cloud, 10).put(KEY, new LanguageSet(["javascript"]), 0);
    expect(stored?.languages().sorted()).toEqual(["python"]);
  });
  it("returns nothing when the server answers with an entry it cannot read", async () => {
    const cloud = new Cloud();
    cloud.seedPayload(KEY, { languages: 5 }, 9000);
    expect(await remoteOver(cloud, 10).put(KEY, new LanguageSet(["a"]), 0)).toBeUndefined();
  });
  it("fails when the server refuses the entry", async () => {
    const cloud = new Cloud();
    cloud.failing = true;
    await expect(remoteOver(cloud).put(KEY, new LanguageSet(["a"]), 0)).rejects.toBeInstanceOf(
      SyncFailure,
    );
  });
});

describe("RemoteProgress invalid records properties", () => {
  const invalidPayload = fc.oneof(
    fc.string(),
    fc.integer(),
    fc.constant(null),
    fc.record({ languages: fc.oneof(fc.string(), fc.integer(), fc.constant(null)) }),
  );
  it("returns only the valid entries whatever invalid ones surround them", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(invalidPayload, { maxLength: 5 }),
        fc.array(fc.anything(), { maxLength: 3 }),
        async (payloads, junk) => {
          const cloud = new Cloud();
          cloud.seedProgress("progress:valid@1", ["javascript"], 5);
          for (const [index, payload] of payloads.entries()) {
            cloud.seedPayload(`progress:bad${index}@1`, payload, 1);
          }
          cloud.corruptProgress.push(
            ...junk.filter((entry) => typeof entry !== "object" || entry === null),
          );
          const entries = await remoteOver(cloud).entries();
          expect(entries.map((entry) => entry.key())).toEqual(["progress:valid@1"]);
        },
      ),
      { numRuns: 100 },
    );
  });
});
