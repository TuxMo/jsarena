import { Cloud } from "@specs/app/sync/cloud";
import { SignedIn } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { SyncRemote } from "@src/app/sync/records/remote";
import { SyncFailure } from "@src/app/sync/records/sync-failure";
import { AccountId } from "@src/core/identity/account-id";
import { DraftSchema } from "@src/core/storage/draft";
import type { StrategyVersion } from "@src/core/versions/version";
import { describe, expect, it } from "vitest";

const HASH = "a".repeat(64);

function version(id: string, savedAt = 1): StrategyVersion {
  return { id, language: "javascript", source: id, metadata: {}, contentHash: HASH, savedAt };
}

function remoteOver(cloud: Cloud): SyncRemote {
  return new SyncRemote(new ApiClient(SignedIn.entering(AccountId.parse("u1")), cloud.fetcher));
}

describe("SyncRemote drafts", () => {
  it("reads every page of remote drafts", async () => {
    const cloud = new Cloud();
    cloud.pageSize = 1;
    cloud.seedDraft("battle:a", ["v1"]);
    cloud.seedDraft("battle:b", ["v2"]);
    cloud.seedDraft("battle:c", ["v3"]);
    const drafts = await remoteOver(cloud).drafts();
    expect(drafts.map((draft) => draft.key)).toEqual(["battle:a", "battle:b", "battle:c"]);
  });

  it("describes a remote draft without a fork source", async () => {
    const cloud = new Cloud();
    cloud.seedDraft("battle:a", ["v1"]);
    expect(await remoteOver(cloud).drafts()).toEqual([
      {
        key: "battle:a",
        schemaVersion: DraftSchema.CURRENT.version(),
        versionIds: ["v1"],
        forkSource: undefined,
      },
    ]);
  });

  it("skips remote drafts that fail validation and keeps the valid ones", async () => {
    const cloud = new Cloud();
    cloud.seedDraft("battle:a", ["v1"]);
    cloud.corruptDrafts.push({ key: "battle:x", schemaVersion: 99 }, "text");
    const drafts = await remoteOver(cloud).drafts();
    expect(drafts.map((draft) => draft.key)).toEqual(["battle:a"]);
  });

  it("fails with the server's reason when the listing is refused", async () => {
    const cloud = new Cloud();
    cloud.failing = true;
    await expect(remoteOver(cloud).drafts()).rejects.toMatchObject({
      failure: { code: "db.failed" },
    });
  });

  it("fails as unreachable when the network is down", async () => {
    const cloud = new Cloud();
    cloud.unreachable = true;
    await expect(remoteOver(cloud).drafts()).rejects.toBeInstanceOf(SyncFailure);
  });
});

describe("SyncRemote versions", () => {
  it("fetches each requested version", async () => {
    const cloud = new Cloud();
    cloud.seed(version("v1"));
    cloud.seed(version("v2"));
    expect(await remoteOver(cloud).versions(["v1", "v2"])).toEqual([version("v1"), version("v2")]);
  });

  it("ignores a version that fails validation", async () => {
    const cloud = new Cloud();
    cloud.seed(version("v1"));
    cloud.corruptVersionIds.add("v1");
    cloud.seed(version("v2"));
    expect(await remoteOver(cloud).versions(["v1", "v2"])).toEqual([version("v2")]);
  });

  it("ignores a version the server no longer holds", async () => {
    expect(await remoteOver(new Cloud()).versions(["gone"])).toEqual([]);
  });

  it("fails when the server errors", async () => {
    const cloud = new Cloud();
    cloud.failing = true;
    await expect(remoteOver(cloud).versions(["v1"])).rejects.toBeInstanceOf(SyncFailure);
  });
});

describe("SyncRemote uploads", () => {
  it("uploads a version under its identifier", async () => {
    const cloud = new Cloud();
    await remoteOver(cloud).upload(version("v1", 9));
    expect(cloud.versions.get("v1")).toEqual(version("v1", 9));
  });

  it("accepts a version the server already holds", async () => {
    const cloud = new Cloud();
    cloud.seed(version("v1"));
    await expect(remoteOver(cloud).upload(version("v1"))).resolves.toBeUndefined();
  });

  it("gives up on a version the server rejects for good, instead of retrying forever", async () => {
    const cloud = new Cloud();
    cloud.seed({ ...version("v1"), contentHash: "b".repeat(64) });
    await expect(remoteOver(cloud).upload(version("v1"))).resolves.toBeUndefined();
  });

  it("fails when the server errors", async () => {
    const cloud = new Cloud();
    cloud.failing = true;
    await expect(remoteOver(cloud).upload(version("v1"))).rejects.toBeInstanceOf(SyncFailure);
  });
});

describe("SyncRemote draft saves", () => {
  it("saves a draft and returns what the server stored", async () => {
    const cloud = new Cloud();
    cloud.seed(version("v1"));
    const draft = {
      key: "battle:a",
      schemaVersion: DraftSchema.CURRENT.version(),
      versionIds: ["v1"],
      forkSource: undefined,
    };
    expect(await remoteOver(cloud).saveDraft(draft)).toEqual(draft);
  });

  it("fails when the draft refers to a version the server lacks", async () => {
    const draft = {
      key: "battle:a",
      schemaVersion: DraftSchema.CURRENT.version(),
      versionIds: ["v1"],
      forkSource: undefined,
    };
    await expect(remoteOver(new Cloud()).saveDraft(draft)).rejects.toMatchObject({
      failure: { code: "version.missing" },
    });
  });
});
