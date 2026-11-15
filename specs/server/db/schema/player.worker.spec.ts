import { applyD1Migrations, env } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";
import { repositoryMigrations } from "../migrations";

const NOW = 1_000;

const insertUser = (id: string) =>
  env.DB.prepare(`INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`).bind(
    id,
    `${id}@example.test`,
    NOW,
    NOW,
  );

const insertPlayer = (userId: string, handleKey: string | null, status = "active") =>
  env.DB.prepare(
    `INSERT INTO player (userId, handle, handleKey, status, createdAt) VALUES (?, ?, ?, ?, ?)`,
  ).bind(userId, handleKey, handleKey, status, NOW);

const insertVersion = (userId: string, id: string) =>
  env.DB.prepare(
    `INSERT INTO strategy_version (userId, id, language, source, metadataJson, contentHash, savedAt) VALUES (?, ?, 'javascript', 'x', '{}', 'h', ?)`,
  ).bind(userId, id, NOW);

const insertDraft = (userId: string, key: string) =>
  env.DB.prepare(
    `INSERT INTO draft (userId, key, schemaVersion, kind, revision, forkItemId, forkRevision, updatedAt) VALUES (?, ?, 1, 'battle', 0, NULL, NULL, ?)`,
  ).bind(userId, key, NOW);

const count = async (table: string): Promise<number> =>
  (await env.DB.prepare(`SELECT COUNT(*) AS total FROM ${table}`).first<number>("total")) ?? -1;

beforeAll(async () => {
  await applyD1Migrations(env.DB, repositoryMigrations());
  await env.DB.batch([insertUser("one"), insertUser("two"), insertUser("three")]);
  await env.DB.batch([insertPlayer("one", "ada"), insertPlayer("three", null)]);
});

describe("player table", () => {
  it("rejects a second player with the same handle key and keeps the first", async () => {
    await expect(insertPlayer("two", "ada").run()).rejects.toThrow(/UNIQUE/i);
    expect(await count("player")).toBe(2);
  });

  it("allows many players that have not claimed a handle yet", async () => {
    await expect(insertPlayer("two", null).run()).resolves.toBeDefined();
  });

  it("rejects a status other than active or banned", async () => {
    await expect(insertPlayer("one", "other", "pending").run()).rejects.toThrow(/CHECK|UNIQUE/i);
  });

  it("stores no rating column", async () => {
    const { results } = await env.DB.prepare(`PRAGMA table_info(player)`).all<{ name: string }>();
    expect(results.map((column) => column.name)).not.toContain("rating");
  });
});

describe("sync tables", () => {
  it("keys strategy versions by owner and identifier", async () => {
    await insertVersion("one", "v1").run();
    await expect(insertVersion("one", "v1").run()).rejects.toThrow(/UNIQUE/i);
    await expect(insertVersion("three", "v1").run()).resolves.toBeDefined();
  });

  it("rejects a draft whose fork columns are not set together", async () => {
    await expect(
      env.DB.prepare(
        `INSERT INTO draft (userId, key, schemaVersion, kind, revision, forkItemId, forkRevision, updatedAt) VALUES ('one', 'forked', 1, 'battle', 0, 'item', NULL, ?)`,
      )
        .bind(NOW)
        .run(),
    ).rejects.toThrow(/CHECK/i);
  });

  it("links a draft only to versions that exist", async () => {
    await insertDraft("one", "draft-a").run();
    const link = (versionId: string) =>
      env.DB.prepare(
        `INSERT INTO draft_version (userId, draftKey, versionId) VALUES ('one', 'draft-a', ?)`,
      ).bind(versionId);
    await expect(link("v1").run()).resolves.toBeDefined();
    await expect(link("missing").run()).rejects.toThrow(/FOREIGN KEY/i);
  });

  it("removes a user's rows from every table when the user is deleted", async () => {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO progress (userId, key, schemaVersion, payloadJson, savedAt, contentHash) VALUES ('one', 'learn', 1, '{}', ?, 'h')`,
      ).bind(NOW),
      env.DB.prepare(
        `INSERT INTO rate_event (id, userId, bucket, at) VALUES ('e1', 'one', 'handle', ?)`,
      ).bind(NOW),
    ]);
    await env.DB.prepare(`DELETE FROM "user" WHERE id = 'one'`).run();
    const tables = [
      "player",
      "strategy_version",
      "draft",
      "draft_version",
      "progress",
      "rate_event",
    ];
    const remaining = await Promise.all(
      tables.map((table) =>
        env.DB.prepare(`SELECT COUNT(*) AS total FROM ${table} WHERE userId = 'one'`).first(
          "total",
        ),
      ),
    );
    expect(remaining).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
