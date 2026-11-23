import { Cloud } from "@specs/app/sync/cloud";
import { SignedIn } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { DraftSync } from "@src/app/sync/records/draft-sync";
import { LocalDrafts } from "@src/app/sync/records/local-drafts";
import { LocalRecords } from "@src/app/sync/records/local-records";
import { SyncRemote } from "@src/app/sync/records/remote";
import { DraftSnapshot } from "@src/app/sync/records/versions/draft-snapshot";
import { VersionLedger } from "@src/app/sync/records/versions/version-ledger";
import { AccountId } from "@src/core/identity/account-id";
import { type Draft, LocalDraft } from "@src/core/storage/draft";
import { LocalStore } from "@src/core/storage/local-store";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const APPEARANCE = {
  seed: 3,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const KEY = "battle:one";

function draftOf(source: string, updatedAt: number, earlier: readonly string[] = []): Draft {
  const strategy = (text: string) => ({ language: "javascript", source: text });
  const draft = LocalDraft.fresh(strategy(source), APPEARANCE, updatedAt).record();
  return { ...draft, history: earlier.map(strategy) };
}

async function fixture() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const drafts = new LocalDrafts(store);
  const cloud = new Cloud();
  const client = new ApiClient(SignedIn.entering(AccountId.parse("u1")), cloud.fetcher);
  const records = new LocalRecords(drafts, new VersionLedger(store));
  return { drafts, cloud, sync: new DraftSync(records, new SyncRemote(client)) };
}

async function seedRemote(cloud: Cloud, draft: Draft): Promise<void> {
  const versions = await new DraftSnapshot(draft, []).versions();
  for (const version of versions) {
    cloud.seed(version);
  }
  cloud.seedDraft(
    KEY,
    versions.map((version) => version.id),
  );
}

function sources(draft: Draft | undefined): readonly string[] | undefined {
  return draft && [draft.strategy.source, ...draft.history.map((strategy) => strategy.source)];
}

describe("DraftSync push", () => {
  it("uploads each version and then the draft that refers to them", async () => {
    const { drafts, cloud, sync } = await fixture();
    await drafts.write(KEY, draftOf("now", 100, ["before"]));
    await sync.push([KEY]);
    const stored = cloud.drafts.get(KEY)?.versionIds.map((id) => cloud.versions.get(id)?.source);
    expect(stored).toEqual(["now", "before"]);
  });

  it("sends versions before the draft that needs them", async () => {
    const { drafts, cloud, sync } = await fixture();
    await drafts.write(KEY, draftOf("now", 100));
    await sync.push([KEY]);
    expect(cloud.requests.map((request) => request.split(" ")[0])).toEqual(["PUT", "PUT"]);
    expect(cloud.requests[0]).toContain("/api/versions/");
  });

  it("brings in versions another browser already saved to the same draft", async () => {
    const { drafts, cloud, sync } = await fixture();
    await seedRemote(cloud, draftOf("elsewhere", 300));
    await drafts.write(KEY, draftOf("here", 100));
    await sync.push([KEY]);
    expect(sources(await drafts.read(KEY))).toEqual(["elsewhere", "here"]);
  });

  it("does nothing for a key whose draft no longer exists", async () => {
    const { cloud, sync } = await fixture();
    await sync.push([KEY]);
    expect(cloud.requests).toEqual([]);
  });

  it("fails and leaves the local draft unchanged when the server errors", async () => {
    const { drafts, cloud, sync } = await fixture();
    await drafts.write(KEY, draftOf("now", 100));
    cloud.failing = true;
    await expect(sync.push([KEY])).rejects.toThrow("db.failed");
    expect(sources(await drafts.read(KEY))).toEqual(["now"]);
  });
});

describe("DraftSync pull", () => {
  it("creates a missing local draft from a remote one", async () => {
    const { drafts, cloud, sync } = await fixture();
    await seedRemote(cloud, draftOf("remote", 200, ["older"]));
    await sync.pull();
    expect(await drafts.read(KEY)).toEqual(draftOf("remote", 200, ["older"]));
  });

  it("merges a local and a remote draft into the same newest-first set on both sides", async () => {
    const { drafts, cloud, sync } = await fixture();
    await seedRemote(cloud, draftOf("remote", 200));
    await drafts.write(KEY, draftOf("local", 100));
    await sync.pull();
    const remoteSources = cloud.drafts
      .get(KEY)
      ?.versionIds.map((id) => cloud.versions.get(id)?.source);
    expect([sources(await drafts.read(KEY)), remoteSources]).toEqual([
      ["remote", "local"],
      ["remote", "local"],
    ]);
  });

  it("keeps the newest eleven versions on both sides after the union", async () => {
    const { drafts, cloud, sync } = await fixture();
    const many = (prefix: string, start: number) =>
      Array.from({ length: 7 }, (_, index) => `${prefix}${index}`).map(
        (text, index) => [text, start + index] as const,
      );
    const remote = draftOf(
      "r-now",
      500,
      many("r", 400).map(([text]) => text),
    );
    await seedRemote(cloud, remote);
    await drafts.write(
      KEY,
      draftOf(
        "l-now",
        300,
        many("l", 200).map(([text]) => text),
      ),
    );
    await sync.pull();
    expect([
      (await drafts.read(KEY))?.history.length,
      cloud.drafts.get(KEY)?.versionIds.length,
    ]).toEqual([10, 11]);
  });

  it("asks for nothing and sends nothing when both sides already agree", async () => {
    const { drafts, cloud, sync } = await fixture();
    await seedRemote(cloud, draftOf("same", 100, ["before"]));
    await drafts.write(KEY, draftOf("same", 100, ["before"]));
    await sync.pull();
    cloud.requests.length = 0;
    await sync.pull();
    expect(cloud.requests).toEqual(["GET /api/sync/drafts"]);
  });

  it("ignores a remote version that fails validation and leaves it stored as it was", async () => {
    const { drafts, cloud, sync } = await fixture();
    await seedRemote(cloud, draftOf("remote", 200));
    const [remoteId] = cloud.drafts.get(KEY)?.versionIds ?? [];
    const before = cloud.versions.get(remoteId as string);
    cloud.corruptVersionIds.add(remoteId as string);
    await drafts.write(KEY, draftOf("local", 100));
    await sync.pull();
    expect([sources(await drafts.read(KEY)), cloud.versions.get(remoteId as string)]).toEqual([
      ["local"],
      before,
    ]);
    expect(cloud.drafts.get(KEY)?.versionIds).toContain(remoteId);
  });

  it("ignores a remote draft that fails validation", async () => {
    const { drafts, cloud, sync } = await fixture();
    cloud.corruptDrafts.push({ key: KEY, schemaVersion: 99 });
    await drafts.write(KEY, draftOf("local", 100));
    await sync.pull();
    expect([sources(await drafts.read(KEY)), cloud.count("PUT")]).toEqual([["local"], 0]);
  });

  it("does not upload a local draft the server has never heard of", async () => {
    const { drafts, cloud, sync } = await fixture();
    await drafts.write(KEY, draftOf("private", 100));
    await sync.pull();
    expect(cloud.count("PUT")).toBe(0);
  });

  it("fails and leaves local drafts unchanged when the server errors", async () => {
    const { drafts, cloud, sync } = await fixture();
    await drafts.write(KEY, draftOf("local", 100));
    cloud.failing = true;
    await expect(sync.pull()).rejects.toThrow("db.failed");
    expect(sources(await drafts.read(KEY))).toEqual(["local"]);
  });
});
describe("DraftSync keys", () => {
  it("ignores keys that belong to lesson progress", async () => {
    const { drafts, cloud, sync } = await fixture();
    await drafts.write(KEY, draftOf("now", 100));
    await sync.push(["progress:one@1"]);
    expect(cloud.requests).toEqual([]);
  });
});

describe("DraftSync invalid remote records properties", () => {
  const invalidDraft = fc.oneof(
    fc.string(),
    fc.integer(),
    fc.constant(null),
    fc.array(fc.anything()),
    fc.record({ key: fc.string(), schemaVersion: fc.integer({ min: 2, max: 99 }) }),
    fc.record({ key: fc.string(), schemaVersion: fc.constant(1), versionIds: fc.integer() }),
  );
  it("keeps local drafts and uploads nothing whatever invalid drafts the server lists", async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(invalidDraft, { maxLength: 4 }), async (invalid) => {
        const { drafts, cloud, sync } = await fixture();
        await drafts.write(KEY, draftOf("local", 100));
        cloud.corruptDrafts.push(...invalid);
        await sync.pull();
        expect(sources(await drafts.read(KEY))).toEqual(["local"]);
        expect(cloud.count("PUT")).toBe(0);
      }),
      { numRuns: 100 },
    );
  });
  it("never adopts or rewrites a remote version that fails validation", async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(fc.boolean(), { minLength: 1, maxLength: 4 }), async (corrupt) => {
        const { drafts, cloud, sync } = await fixture();
        const remote = draftOf(
          "r0",
          300,
          corrupt.slice(1).map((_, index) => `r${index + 1}`),
        );
        await seedRemote(cloud, remote);
        const ids = cloud.drafts.get(KEY)?.versionIds ?? [];
        const before = new Map(cloud.versions);
        const corrupted = ids.filter((_, index) => corrupt[index]);
        for (const id of corrupted) {
          cloud.corruptVersionIds.add(id);
        }
        const bad = corrupted.map((id) => before.get(id)?.source);
        await sync.pull();
        const adopted = sources(await drafts.read(KEY)) ?? [];
        expect(adopted.filter((source) => bad.includes(source))).toEqual([]);
        expect(cloud.versions).toEqual(before);
      }),
      { numRuns: 100 },
    );
  });
});
