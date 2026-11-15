import { RequestTimeout } from "@src/app/api/deadline";
import {
  type DraftBody,
  type ProgressBody,
  SyncedDrafts,
  SyncedProgress,
  SyncedVersions,
} from "@src/app/api/endpoints/sync";
import { DraftSchema } from "@src/core/storage/draft";
import { ProgressSchema } from "@src/core/versions/progress-entry";
import { describe, expect, it } from "vitest";

const HASH = "a".repeat(64);
const version = {
  language: "javascript",
  source: "return 1;",
  metadata: {},
  contentHash: HASH,
  savedAt: 5,
};

describe("sync endpoints", () => {
  it("fetches a version by an encoded identifier", () => {
    expect(SyncedVersions.API.get("v 1").terms).toMatchObject({
      method: "GET",
      path: "/api/versions/v%201",
    });
  });

  it("accepts a version record and rejects one with an extra key", () => {
    const shape = SyncedVersions.API.get("v1").response;
    expect([
      shape.parse({ id: "v1", ...version }).isAccepted(),
      shape.parse({ id: "v1", ...version, x: 1 }).isAccepted(),
    ]).toEqual([true, false]);
  });

  it("rejects a version whose metadata is not an object", () => {
    const shape = SyncedVersions.API.get("v1").response;
    expect(shape.parse({ id: "v1", ...version, metadata: "text" }).isAccepted()).toBe(false);
  });

  it("rejects a version whose source is over 32768 bytes", () => {
    const shape = SyncedVersions.API.get("v1").response;
    const parsed = shape.parse({ id: "v1", ...version, source: "a".repeat(32769) });
    expect(parsed.code().name).toBe("payload.too-large");
  });

  it("uploads a version without its identifier in the body", () => {
    expect(SyncedVersions.API.put("v1", version).terms).toMatchObject({
      method: "PUT",
      path: "/api/versions/v1",
      body: version,
    });
  });

  it("accepts created and unchanged upload answers only", () => {
    const shape = SyncedVersions.API.put("v1", version).response;
    const answers = [
      { id: "v1", status: "created" },
      { id: "v1", status: "unchanged" },
      { id: "v1", status: "x" },
    ];
    expect(answers.map((answer) => shape.parse(answer).isAccepted())).toEqual([true, true, false]);
  });

  it("lists the first page of drafts with no query", () => {
    expect(SyncedDrafts.API.page(undefined).terms).toMatchObject({
      path: "/api/sync/drafts",
      access: "session",
    });
  });

  it("lists a later page of drafts with the encoded cursor", () => {
    expect(SyncedDrafts.API.page("learn:a:javascript").terms.path).toBe(
      "/api/sync/drafts?cursor=learn%3Aa%3Ajavascript",
    );
  });

  it("accepts a draft page and rejects a draft with too many versions", () => {
    const shape = SyncedDrafts.API.page(undefined).response;
    const draft = {
      key: "battle:b1",
      schemaVersion: DraftSchema.CURRENT.version(),
      versionIds: ["v1"],
      forkSource: null,
    };
    const many = { ...draft, versionIds: Array.from({ length: 12 }, (_, index) => `v${index}`) };
    expect([
      shape.parse({ drafts: [draft], nextCursor: null }).isAccepted(),
      shape.parse({ drafts: [many], nextCursor: null }).isAccepted(),
    ]).toEqual([true, false]);
  });

  it("ignores a remote draft with an unsupported schema version", () => {
    const shape = SyncedDrafts.API.page(undefined).response;
    const future = { key: "battle:b1", schemaVersion: 99, versionIds: [], forkSource: null };
    expect(shape.parse({ drafts: [future], nextCursor: null }).isAccepted()).toBe(false);
  });

  it("lists draft entries without judging each one, so the caller can skip bad ones", () => {
    const shape = SyncedDrafts.API.entries("learn:a:javascript").response;
    const entries = [{ key: "battle:b1", schemaVersion: 99 }, "text"];
    expect([
      SyncedDrafts.API.entries("learn:a:javascript").terms.path,
      shape.parse({ drafts: entries, nextCursor: null }).isAccepted(),
      shape.parse({ drafts: "none", nextCursor: null }).isAccepted(),
    ]).toEqual(["/api/sync/drafts?cursor=learn%3Aa%3Ajavascript", true, false]);
  });

  it("saves a draft under an encoded key", () => {
    const draft: DraftBody = {
      schemaVersion: DraftSchema.CURRENT.version(),
      versionIds: ["v1"],
      forkSource: null,
    };
    expect(SyncedDrafts.API.put("learn:a:javascript", draft).terms).toMatchObject({
      method: "PUT",
      path: "/api/drafts/learn%3Aa%3Ajavascript",
      body: draft,
    });
  });

  it("lists progress and saves one entry", () => {
    const entry: ProgressBody = {
      schemaVersion: ProgressSchema.CURRENT.version(),
      payload: {},
      savedAt: 1,
      contentHash: HASH,
    };
    expect(SyncedProgress.API.page("progress:a@1").terms.path).toBe(
      "/api/sync/progress?cursor=progress%3Aa%401",
    );
    expect(SyncedProgress.API.put("progress:a@1", entry).terms).toMatchObject({
      method: "PUT",
      body: entry,
    });
  });

  it("gives sync requests the standard 5 second limit", () => {
    expect(SyncedProgress.API.page(undefined).terms.timeoutMilliseconds).toBe(
      RequestTimeout.STANDARD.milliseconds(),
    );
  });
});
