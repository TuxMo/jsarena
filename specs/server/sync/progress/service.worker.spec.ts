import { env } from "cloudflare:test";
import { ProgressSchema } from "@src/core/versions/progress-entry";
import { ProgressKey } from "@src/core/versions/progress-key";
import { beforeAll, describe, expect, it } from "vitest";
import {
  asUser,
  createAccount,
  HASH,
  interferingDatabase,
  prepareDatabase,
  rowCount,
  syncApi,
} from "../sync-app";

const send = syncApi();
const KEY = ProgressKey.of({ id: "lesson-1", version: 1 }).value();
const LOWER_HASH = "1".repeat(64);
const HIGHER_HASH = "f".repeat(64);

beforeAll(prepareDatabase);

function entry(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: ProgressSchema.CURRENT.version(),
    payload: { solved: true },
    savedAt: 1_000,
    contentHash: HASH,
    ...overrides,
  };
}

function putProgress(user: string, body: unknown, key = KEY, api = send) {
  return api(`/api/progress/${key}`, asUser(user, "PUT", body));
}

async function listedProgress(user: string, query = "") {
  const response = await send(`/api/sync/progress${query}`, asUser(user));
  return (await response.json()) as {
    progress: { key: string; savedAt: number }[];
    nextCursor: string | null;
  };
}

async function stored(user: string) {
  const statement = `SELECT savedAt, contentHash FROM progress WHERE userId = ? AND key = ?`;
  return env.DB.prepare(statement)
    .bind(user, KEY)
    .first<{ savedAt: number; contentHash: string }>();
}

describe("PUT /api/progress/:key", () => {
  it("stores a new entry and lists it", async () => {
    const user = await createAccount();
    const response = await putProgress(user, entry());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ key: KEY, ...entry() });
    expect((await listedProgress(user)).progress).toEqual([{ key: KEY, ...entry() }]);
  });

  it("replaces an older entry with a newer one", async () => {
    const user = await createAccount();
    await putProgress(user, entry());
    const response = await putProgress(user, entry({ savedAt: 2_000, payload: { solved: false } }));
    expect(await response.json()).toEqual({
      key: KEY,
      ...entry({ savedAt: 2_000, payload: { solved: false } }),
    });
    expect((await stored(user))?.savedAt).toBe(2_000);
  });

  it("keeps the stored entry and returns it when the submitted one is older", async () => {
    const user = await createAccount();
    await putProgress(user, entry({ savedAt: 2_000 }));
    const response = await putProgress(user, entry({ savedAt: 1_000, payload: { solved: false } }));
    expect(await response.json()).toEqual({ key: KEY, ...entry({ savedAt: 2_000 }) });
    expect((await stored(user))?.savedAt).toBe(2_000);
  });

  it("breaks equal saved times by the greater content hash", async () => {
    const user = await createAccount();
    await putProgress(user, entry({ contentHash: LOWER_HASH }));
    await putProgress(user, entry({ contentHash: HIGHER_HASH }));
    await putProgress(user, entry({ contentHash: LOWER_HASH }));
    expect((await stored(user))?.contentHash).toBe(HIGHER_HASH);
  });

  it("is idempotent when the same entry is sent twice", async () => {
    const user = await createAccount();
    await putProgress(user, entry());
    const again = await putProgress(user, entry());
    expect(again.status).toBe(200);
    expect(await rowCount("progress", user)).toBe(1);
  });

  it("converges on the newest entry when two writers race", async () => {
    const user = await createAccount();
    const both = await Promise.all([
      putProgress(user, entry({ savedAt: 3_000 })),
      putProgress(user, entry({ savedAt: 2_000 })),
    ]);
    expect(both.map((response) => response.status)).toEqual([200, 200]);
    expect((await stored(user))?.savedAt).toBe(3_000);
  });

  it("gives up with progress.conflict when the stored entry keeps changing underneath it", async () => {
    const user = await createAccount();
    await putProgress(user, entry({ savedAt: 10 }));
    const bump = `UPDATE progress SET savedAt = savedAt + 1 WHERE userId = ?`;
    const racing = interferingDatabase("UPDATE progress", async () => {
      await env.DB.prepare(bump).bind(user).run();
    });
    const response = await putProgress(user, entry({ savedAt: 1_000 }), KEY, syncApi(racing));
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: { code: "progress.conflict" } });
    expect((await stored(user))?.savedAt).toBe(13);
  });

  it("rejects an unsupported schema version, a bad key, and an oversize payload", async () => {
    const user = await createAccount();
    expect((await putProgress(user, entry({ schemaVersion: 1 }))).status).toBe(400);
    expect((await putProgress(user, entry(), "battle:x")).status).toBe(400);
    const payload = { text: "a".repeat(3_000) };
    expect((await putProgress(user, entry({ payload }))).status).toBe(413);
    expect(await rowCount("progress", user)).toBe(0);
  });

  it("never reads or changes another account's entry", async () => {
    const owner = await createAccount();
    const stranger = await createAccount();
    await putProgress(owner, entry({ savedAt: 5_000 }));
    await putProgress(stranger, entry({ savedAt: 1_000 }));
    expect((await stored(owner))?.savedAt).toBe(5_000);
    expect((await listedProgress(stranger)).progress).toHaveLength(1);
  });
});

describe("GET /api/sync/progress", () => {
  it("pages at 50 entries with a keyset cursor", async () => {
    const user = await createAccount();
    const inserts = Array.from({ length: 51 }, (_, index) =>
      env.DB.prepare(
        `INSERT INTO progress (userId, key, schemaVersion, payloadJson, savedAt, contentHash) VALUES (?, ?, ?, '{}', 1, ?)`,
      ).bind(
        user,
        ProgressKey.of({ id: `l${String(index).padStart(2, "0")}`, version: 1 }).value(),
        ProgressSchema.CURRENT.version(),
        HASH,
      ),
    );
    await env.DB.batch(inserts);
    const first = await listedProgress(user);
    expect(first.progress).toHaveLength(50);
    expect(first.nextCursor).toBe(ProgressKey.of({ id: "l50", version: 1 }).value());
    expect(first.progress.map((entry) => entry.key)).not.toContain(first.nextCursor);
    const second = await listedProgress(
      user,
      `?cursor=${encodeURIComponent(first.nextCursor ?? "")}`,
    );
    expect(second.progress).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
  });
});
