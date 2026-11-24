import { applyD1Migrations, env } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";
import { repositoryMigrations } from "../migrations";

const NOW = 1_000;
const ITEM_ID = "item-a";

const run = (sql: string, ...values: unknown[]) => env.DB.prepare(sql).bind(...values);

const insertUser = (id: string) =>
  run(
    `INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`,
    id,
    `${id}@example.test`,
    NOW,
    NOW,
  );

const insertItem = (id: string, ownerId: string) =>
  run(
    `INSERT INTO published_item (id, ownerId, displayName, displayNameKey, description, appearanceJson, visibility, lifecycle, moderation, moderationReason, currentRevision, createdAt, updatedAt) VALUES (?, ?, 'Bot', ?, '', '{}', 'public', 'active', 'visible', NULL, 1, ?, ?)`,
    id,
    ownerId,
    `bot-${id}`,
    NOW,
    NOW,
  );

const insertRevision = (itemId: string, revision: number, hash = "hash") =>
  run(
    `INSERT INTO published_revision (itemId, number, language, source, sourceHash, forkItemId, forkRevision, publishedAt) VALUES (?, ?, 'javascript', 'x', ?, NULL, NULL, ?)`,
    itemId,
    revision,
    hash,
    NOW,
  );

const insertSourceOwner = (hash: string, ownerId: string) =>
  run(
    `INSERT OR IGNORE INTO source_owner (language, sourceHash, ownerId) VALUES ('javascript', ?, ?)`,
    hash,
    ownerId,
  );

const insertClaim = (hash: string, ownerId: string, itemId: string, revision: number) =>
  run(
    `INSERT INTO source_claim (language, sourceHash, ownerId, itemId, revision) VALUES ('javascript', ?, ?, ?, ?)`,
    hash,
    ownerId,
    itemId,
    revision,
  );

const insertChallenge = (id: string, seed: number, state = "open") =>
  run(
    `INSERT INTO challenge (id, seed, challengerId, challengerItemId, challengerRevision, opponentItemId, opponentRevision, pairKey, state, createdAt, expiresAt) VALUES (?, ?, 'one', 'item-a', 1, 'item-b', 1, 'item-a:item-b', ?, ?, ?)`,
    id,
    seed,
    state,
    NOW,
    NOW + 1,
  );

const insertMatch = (id: string, challengeId: string, seed: number) =>
  run(
    `INSERT INTO ranked_match (id, challengeId, seed, challengerId, opponentId, challengerItemId, challengerRevision, opponentItemId, opponentRevision, pairKey, engineVersion, replayJson, winner, verification, submittedAt) VALUES (?, ?, ?, 'one', 'two', 'item-a', 1, 'item-b', 1, 'item-a:item-b', '1', '{}', 'challenger', 'submitted', ?)`,
    id,
    challengeId,
    seed,
    NOW,
  );

const insertLedger = (matchId: string, itemId: string) =>
  run(
    `INSERT INTO rating_ledger (matchId, itemId, revision, before, delta, voided) VALUES (?, ?, 1, 1200, 16, 0)`,
    matchId,
    itemId,
  );

const insertReport = (reporterId: string, targetKind: string, targetId: string, id: string) =>
  run(
    `INSERT INTO report (id, reporterId, targetKind, targetId, reasonCode, createdAt) VALUES (?, ?, ?, ?, 'spam', ?)`,
    id,
    reporterId,
    targetKind,
    targetId,
    NOW,
  );

const total = async (table: string): Promise<number> =>
  (await env.DB.prepare(`SELECT COUNT(*) AS total FROM ${table}`).first<number>("total")) ?? -1;

beforeAll(async () => {
  await applyD1Migrations(env.DB, repositoryMigrations());
  await env.DB.batch([insertUser("one"), insertUser("two")]);
  await env.DB.batch([insertItem(ITEM_ID, "one"), insertItem("item-b", "two")]);
  await env.DB.batch([insertRevision(ITEM_ID, 1, "h1"), insertRevision("item-b", 1, "h2")]);
});

describe("published tables", () => {
  it("rejects a second revision with the same item and number and keeps the first", async () => {
    const before = await total("published_revision");
    await expect(insertRevision(ITEM_ID, 1, "other").run()).rejects.toThrow(/UNIQUE/i);
    expect(await total("published_revision")).toBe(before);
  });

  it("starts every revision at Rating 1200", async () => {
    const rating = await env.DB.prepare(
      `SELECT rating FROM published_revision WHERE itemId = ? AND number = 1`,
    )
      .bind(ITEM_ID)
      .first("rating");
    expect(rating).toBe(1200);
  });

  it("stores Rating on published_revision only", async () => {
    const { results } = await env.DB.prepare(
      `SELECT m.name AS tableName FROM sqlite_master m, pragma_table_info(m.name) c WHERE m.type = 'table' AND c.name LIKE '%rating' AND c.name NOT LIKE 'forkRevision'`,
    ).all<{ tableName: string }>();
    expect(results.map((row) => row.tableName)).toEqual(["published_revision"]);
  });

  it.each([
    ["visibility", "'secret', 'active', 'visible'"],
    ["lifecycle", "'public', 'gone', 'visible'"],
    ["moderation", "'public', 'active', 'removed'"],
  ])("rejects an unknown %s", async (_name, values) => {
    await expect(
      env.DB.prepare(
        `INSERT INTO published_item (id, ownerId, displayName, displayNameKey, description, appearanceJson, visibility, lifecycle, moderation, moderationReason, currentRevision, createdAt, updatedAt) VALUES ('bad', 'one', 'Bot', 'bot', '', '{}', ${values}, NULL, 1, ${NOW}, ${NOW})`,
      ).run(),
    ).rejects.toThrow(/CHECK/i);
  });
});

describe("source ownership", () => {
  beforeAll(async () => {
    await env.DB.batch([insertSourceOwner("h1", "one"), insertSourceOwner("h2", "two")]);
  });

  it("allows the holder to claim the same hash again", async () => {
    await env.DB.batch([insertRevision(ITEM_ID, 2, "h1"), insertSourceOwner("h1", "one")]);
    await expect(insertClaim("h1", "one", ITEM_ID, 1).run()).resolves.toBeDefined();
    await expect(insertClaim("h1", "one", ITEM_ID, 2).run()).resolves.toBeDefined();
  });

  it("keeps the first holder when another owner inserts the same hash", async () => {
    await insertSourceOwner("h1", "two").run();
    const holder = await env.DB.prepare(
      `SELECT ownerId FROM source_owner WHERE sourceHash = 'h1'`,
    ).first("ownerId");
    expect(holder).toBe("one");
  });

  it("rejects a claim by another owner and writes nothing", async () => {
    const before = await total("source_claim");
    await expect(insertClaim("h1", "two", "item-b", 1).run()).rejects.toThrow(/FOREIGN KEY/i);
    expect(await total("source_claim")).toBe(before);
  });

  it("rejects a second owner row for one language and hash", async () => {
    await expect(
      run(
        `INSERT INTO source_owner (language, sourceHash, ownerId) VALUES ('javascript', 'h1', 'two')`,
      ).run(),
    ).rejects.toThrow(/UNIQUE/i);
  });

  it("removes a claim when its revision is deleted", async () => {
    await insertClaim("h2", "two", "item-b", 1).run();
    await env.DB.prepare(`DELETE FROM published_revision WHERE itemId = 'item-b'`).run();
    expect(
      await env.DB.prepare(`SELECT COUNT(*) AS n FROM source_claim WHERE itemId = 'item-b'`).first(
        "n",
      ),
    ).toBe(0);
    await insertRevision("item-b", 1, "h2").run();
  });
});

describe("challenges and matches", () => {
  beforeAll(async () => {
    await insertChallenge("c1", 7).run();
  });

  it("rejects a second challenge with the same seed", async () => {
    await expect(insertChallenge("c2", 7).run()).rejects.toThrow(/UNIQUE/i);
  });

  it("rejects an unknown challenge state", async () => {
    await expect(insertChallenge("c3", 8, "weird").run()).rejects.toThrow(/CHECK/i);
  });

  it("rejects a challenge that pins a revision that does not exist", async () => {
    await expect(
      run(
        `INSERT INTO challenge (id, seed, challengerId, challengerItemId, challengerRevision, opponentItemId, opponentRevision, pairKey, state, createdAt, expiresAt) VALUES ('c4', 9, 'one', 'item-a', 1, 'item-b', 99, 'k', 'open', ?, ?)`,
        NOW,
        NOW,
      ).run(),
    ).rejects.toThrow(/FOREIGN KEY/i);
  });

  it("rejects a second match with the same seed and keeps the first", async () => {
    await insertChallenge("c5", 10).run();
    await insertMatch("m1", "c1", 7).run();
    await expect(insertMatch("m2", "c5", 7).run()).rejects.toThrow(/UNIQUE/i);
    expect(await total("ranked_match")).toBe(1);
  });

  it("rejects a second match for one challenge", async () => {
    await expect(insertMatch("m3", "c1", 11).run()).rejects.toThrow(/UNIQUE/i);
  });

  it("keys ledger rows by match, item, and revision", async () => {
    await insertLedger("m1", ITEM_ID).run();
    await expect(insertLedger("m1", ITEM_ID).run()).rejects.toThrow(/UNIQUE/i);
    await expect(insertLedger("missing", ITEM_ID).run()).rejects.toThrow(/FOREIGN KEY/i);
  });

  it("keeps the match and sets the opponent to null when the opponent account is deleted", async () => {
    await env.DB.prepare(`DELETE FROM "user" WHERE id = 'two'`).run();
    const row = await env.DB.prepare(
      `SELECT opponentId, winner FROM ranked_match WHERE id = 'm1'`,
    ).first<{
      opponentId: string | null;
      winner: string;
    }>();
    expect(row).toEqual({ opponentId: null, winner: "challenger" });
  });

  it("removes the matches and ledger rows of a deleted challenger", async () => {
    await env.DB.prepare(`DELETE FROM "user" WHERE id = 'one'`).run();
    expect([await total("ranked_match"), await total("rating_ledger")]).toEqual([0, 0]);
  });
});

describe("moderation tables", () => {
  beforeAll(async () => {
    await env.DB.batch([insertUser("three"), insertUser("four")]);
  });

  it("rejects the same reporter reporting the same target twice", async () => {
    await insertReport("three", "item", "item-x", "r1").run();
    await expect(insertReport("three", "item", "item-x", "r2").run()).rejects.toThrow(/UNIQUE/i);
    await expect(insertReport("four", "item", "item-x", "r3").run()).resolves.toBeDefined();
  });

  it("cannot store a report that names a match", async () => {
    await expect(insertReport("three", "match", "m1", "r4").run()).rejects.toThrow(/CHECK/i);
  });

  it("keeps takedown records after the reporter and item are gone", async () => {
    await run(
      `INSERT INTO takedown (id, publishedId, at, reasonCode, action) VALUES ('t1', 'gone-item', ?, 'abuse', 'takedown')`,
      NOW,
    ).run();
    await env.DB.prepare(`DELETE FROM "user" WHERE id = 'three'`).run();
    expect(await total("takedown")).toBe(1);
  });

  it("rejects a takedown action other than takedown or restore", async () => {
    await expect(
      run(
        `INSERT INTO takedown (id, publishedId, at, reasonCode, action) VALUES ('t2', 'x', ?, 'abuse', 'erase')`,
        NOW,
      ).run(),
    ).rejects.toThrow(/CHECK/i);
  });
});
