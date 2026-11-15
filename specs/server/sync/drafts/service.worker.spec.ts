import { env } from "cloudflare:test";
import { DraftSchema } from "@src/core/storage/draft";
import { DraftKey } from "@src/core/versions/draft-key";
import { beforeAll, describe, expect, it } from "vitest";
import {
  asUser,
  createAccount,
  databaseWith,
  prepareDatabase,
  rowCount,
  type Send,
  syncApi,
  uploadVersion,
} from "../sync-app";

const send = syncApi();
const KEY = DraftKey.battle("draft-1").value();
const FORK = { itemId: "item-1", revision: 2 };

beforeAll(prepareDatabase);

function hashOf(index: number) {
  return index.toString(16).padStart(64, "0");
}

async function seed(user: string, count: number, offset = 0) {
  for (let index = offset; index < offset + count; index += 1) {
    const overrides = { savedAt: 1_000 + index, contentHash: hashOf(index) };
    await uploadVersion(send, user, `v${index}`, overrides);
  }
}

function putDraft(user: string, ids: string[], extra: Record<string, unknown> = {}, key = KEY) {
  const body = {
    schemaVersion: DraftSchema.CURRENT.version(),
    versionIds: ids,
    forkSource: null,
    ...extra,
  };
  return send(`/api/drafts/${key}`, asUser(user, "PUT", body));
}

async function listedDrafts(user: string, query = "") {
  const response = await send(`/api/sync/drafts${query}`, asUser(user));
  return (await response.json()) as {
    drafts: { key: string; versionIds: string[] }[];
    nextCursor: string | null;
  };
}

async function linkedIds(user: string, key = KEY) {
  const statement = `SELECT versionId FROM draft_version WHERE userId = ? AND draftKey = ? ORDER BY versionId`;
  const { results } = await env.DB.prepare(statement).bind(user, key).all<{ versionId: string }>();
  return results.map((row) => row.versionId);
}

describe("PUT /api/drafts/:key", () => {
  it("creates a draft that lists its versions newest first", async () => {
    const user = await createAccount();
    await seed(user, 3);
    const response = await putDraft(user, ["v0", "v2", "v1"]);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      key: KEY,
      schemaVersion: DraftSchema.CURRENT.version(),
      versionIds: ["v2", "v1", "v0"],
      forkSource: null,
    });
    expect((await listedDrafts(user)).drafts[0]?.versionIds).toEqual(["v2", "v1", "v0"]);
  });

  it("accepts learn keys", async () => {
    const user = await createAccount();
    await seed(user, 1);
    const response = await putDraft(
      user,
      ["v0"],
      {},
      DraftKey.learn("lesson-1", "javascript").value(),
    );
    expect(response.status).toBe(200);
  });

  it("unions the submitted identifiers into the stored set", async () => {
    const user = await createAccount();
    await seed(user, 3);
    await putDraft(user, ["v0", "v1"]);
    const merged = await putDraft(user, ["v1", "v2"]);
    expect(((await merged.json()) as { versionIds: string[] }).versionIds).toEqual([
      "v2",
      "v1",
      "v0",
    ]);
    expect(await linkedIds(user)).toEqual(["v0", "v1", "v2"]);
  });

  it("is idempotent when the same set is sent twice", async () => {
    const user = await createAccount();
    await seed(user, 2);
    const first = await (await putDraft(user, ["v0", "v1"])).json();
    const second = await (await putDraft(user, ["v0", "v1"])).json();
    expect(second).toEqual(first);
    expect(await rowCount("draft", user)).toBe(1);
  });

  it("keeps the current version and ten earlier versions after the union", async () => {
    const user = await createAccount();
    await seed(user, 13);
    await putDraft(user, ["v0", "v1", "v2", "v3", "v4", "v5", "v6"]);
    const merged = await putDraft(user, ["v5", "v6", "v7", "v8", "v9", "v10", "v11", "v12"]);
    const { versionIds } = (await merged.json()) as { versionIds: string[] };
    expect(versionIds).toHaveLength(11);
    expect(versionIds[0]).toBe("v12");
    expect(versionIds).not.toContain("v0");
    expect(versionIds).not.toContain("v1");
  });

  it("removes dropped versions that no draft refers to any more", async () => {
    const user = await createAccount();
    await seed(user, 12);
    await putDraft(
      user,
      Array.from({ length: 11 }, (_, index) => `v${index + 1}`),
    );
    await putDraft(user, ["v0"]);
    expect(await rowCount("strategy_version", user)).toBe(11);
    expect(await linkedIds(user)).not.toContain("v0");
  });

  it("keeps a dropped version that another draft still refers to", async () => {
    const user = await createAccount();
    await seed(user, 12);
    await putDraft(user, ["v0"], {}, DraftKey.battle("other").value());
    await putDraft(
      user,
      Array.from({ length: 11 }, (_, index) => `v${index + 1}`),
    );
    await putDraft(user, ["v0"]);
    expect(await rowCount("strategy_version", user)).toBe(12);
  });

  it("rejects an identifier the server does not hold with version.missing and stores nothing", async () => {
    const user = await createAccount();
    await seed(user, 1);
    const response = await putDraft(user, ["v0", "unknown"]);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: { code: "version.missing" } });
    expect(await rowCount("draft", user)).toBe(0);
    expect(await rowCount("draft_version", user)).toBe(0);
  });

  it("stores the fork source once and keeps it through later merges", async () => {
    const user = await createAccount();
    await seed(user, 2);
    await putDraft(user, ["v0"], { forkSource: FORK });
    const later = await putDraft(user, ["v1"], { forkSource: { itemId: "item-9", revision: 9 } });
    expect(((await later.json()) as { forkSource: unknown }).forkSource).toEqual(FORK);
    const kept = await putDraft(user, ["v1"], { forkSource: null });
    expect(((await kept.json()) as { forkSource: unknown }).forkSource).toEqual(FORK);
  });

  it("merges two concurrent writers into one draft holding both sets", async () => {
    const user = await createAccount();
    await seed(user, 4);
    const both = await Promise.all([putDraft(user, ["v0", "v1"]), putDraft(user, ["v2", "v3"])]);
    expect(both.map((response) => response.status)).toEqual([200, 200]);
    expect(await linkedIds(user)).toEqual(["v0", "v1", "v2", "v3"]);
    const statement = `SELECT revision FROM draft WHERE userId = ?`;
    expect(await env.DB.prepare(statement).bind(user).first<number>("revision")).toBe(2);
  });

  it("gives up after three attempts with draft.conflict and stores nothing from the request", async () => {
    const user = await createAccount();
    await seed(user, 2);
    await putDraft(user, ["v0"]);
    let attempts = 0;
    const racing = databaseWith({
      async batch(statements: D1PreparedStatement[]) {
        attempts += 1;
        await env.DB.prepare(`UPDATE draft SET revision = revision + 1 WHERE userId = ?`)
          .bind(user)
          .run();
        return env.DB.batch(statements);
      },
    } as Partial<D1Database>);
    const response = await putDraft2(syncApi(racing), user, ["v1"]);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: { code: "draft.conflict" } });
    expect(attempts).toBe(3);
    expect(await linkedIds(user)).toEqual(["v0"]);
  });

  it("rejects an unsupported schema version, a bad key, and too many identifiers", async () => {
    const user = await createAccount();
    const unsupported = await putDraft(user, [], {
      schemaVersion: DraftSchema.CURRENT.version() + 1,
    });
    expect(unsupported.status).toBe(400);
    const badKey = await putDraft(user, [], {}, "other:thing");
    expect(badKey.status).toBe(400);
    const tooMany = await putDraft(
      user,
      Array.from({ length: 12 }, (_, index) => `v${index}`),
    );
    expect(tooMany.status).toBe(413);
    expect(await rowCount("draft", user)).toBe(0);
  });

  it("never lets one account reference or change another account's versions", async () => {
    const owner = await createAccount();
    const stranger = await createAccount();
    await seed(owner, 1);
    await putDraft(owner, ["v0"]);
    const response = await putDraft(stranger, ["v0"]);
    expect(response.status).toBe(409);
    expect(await linkedIds(owner)).toEqual(["v0"]);
    expect(await rowCount("draft", stranger)).toBe(0);
  });
});

function putDraft2(api: Send, user: string, ids: string[]) {
  const body = { schemaVersion: DraftSchema.CURRENT.version(), versionIds: ids, forkSource: null };
  return api(`/api/drafts/${KEY}`, asUser(user, "PUT", body));
}

describe("GET /api/sync/drafts", () => {
  it("returns only the caller's drafts", async () => {
    const owner = await createAccount();
    const stranger = await createAccount();
    await seed(owner, 1);
    await putDraft(owner, ["v0"]);
    expect((await listedDrafts(owner)).drafts).toHaveLength(1);
    expect((await listedDrafts(stranger)).drafts).toEqual([]);
  });

  it("pages at 50 drafts with a keyset cursor and no repeats", async () => {
    const user = await createAccount();
    const inserts = Array.from({ length: 51 }, (_, index) =>
      env.DB.prepare(
        `INSERT INTO draft (userId, key, schemaVersion, kind, revision, forkItemId, forkRevision, updatedAt) VALUES (?, ?, ?, 'battle', 0, NULL, NULL, 1)`,
      ).bind(
        user,
        DraftKey.battle(`d${String(index).padStart(2, "0")}`).value(),
        DraftSchema.CURRENT.version(),
      ),
    );
    await env.DB.batch(inserts);
    const first = await listedDrafts(user);
    expect(first.drafts).toHaveLength(50);
    expect(first.nextCursor).toBe(DraftKey.battle("d50").value());
    const second = await listedDrafts(
      user,
      `?cursor=${encodeURIComponent(first.nextCursor ?? "")}`,
    );
    expect(second.drafts.map((entry) => entry.key)).toEqual([DraftKey.battle("d50").value()]);
    expect(second.nextCursor).toBeNull();
  });

  it("rejects an invalid cursor", async () => {
    const user = await createAccount();
    const response = await send("/api/sync/drafts?cursor=nope", asUser(user));
    expect(response.status).toBe(400);
  });
});
