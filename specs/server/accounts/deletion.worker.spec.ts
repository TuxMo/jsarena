import { beforeAll, describe, expect, it } from "vitest";
import {
  addPlayer,
  addUser,
  clientFor,
  count,
  prepareDatabase,
  rows,
  run,
} from "./accounts-fixture";

const NOW = 1_700_000_000_000;
const GONE = "gone";
const STAYS = "stays";

const insertAccountData = async (userId: string, suffix: string) => {
  const item = `item-${suffix}`;
  await addPlayer(userId, `handle_${suffix}`);
  await run(
    `INSERT INTO session (id, expiresAt, token, createdAt, updatedAt, userId) VALUES (?, ?, ?, ?, ?, ?)`,
    `s-${suffix}`,
    NOW,
    `t-${suffix}`,
    NOW,
    NOW,
    userId,
  );
  await run(
    `INSERT INTO account (id, accountId, providerId, userId, createdAt, updatedAt) VALUES (?, ?, 'google', ?, ?, ?)`,
    `a-${suffix}`,
    `subject-${suffix}`,
    userId,
    NOW,
    NOW,
  );
  await run(
    `INSERT INTO strategy_version (userId, id, language, source, metadataJson, contentHash, savedAt) VALUES (?, 'v1', 'javascript', 'x', '{}', 'h', ?)`,
    userId,
    NOW,
  );
  await run(
    `INSERT INTO draft (userId, key, schemaVersion, kind, revision, updatedAt) VALUES (?, 'k', 1, 'battle', 0, ?)`,
    userId,
    NOW,
  );
  await run(`INSERT INTO draft_version VALUES (?, 'k', 'v1')`, userId);
  await run(`INSERT INTO progress VALUES (?, 'p', 1, '{}', ?, 'h')`, userId, NOW);
  await run(`INSERT INTO rate_event VALUES (?, ?, 'handle', ?)`, `e-${suffix}`, userId, NOW);
  await run(
    `INSERT INTO published_item (id, ownerId, displayName, displayNameKey, description, appearanceJson, visibility, lifecycle, moderation, moderationReason, currentRevision, createdAt, updatedAt) VALUES (?, ?, 'Bot', ?, '', '{}', 'public', 'active', 'visible', NULL, 1, ?, ?)`,
    item,
    userId,
    `bot-${suffix}`,
    NOW,
    NOW,
  );
  await run(
    `INSERT INTO published_revision (itemId, number, language, source, sourceHash, rating, publishedAt) VALUES (?, 1, 'javascript', 'x', ?, 1200, ?)`,
    item,
    `hash-${suffix}`,
    NOW,
  );
  await run(`INSERT INTO source_owner VALUES ('javascript', ?, ?)`, `hash-${suffix}`, userId);
  await run(
    `INSERT INTO source_claim VALUES ('javascript', ?, ?, ?, 1)`,
    `hash-${suffix}`,
    userId,
    item,
  );
};

const insertMatch = async (id: string, seed: number, [challenger, opponent]: string[]) => {
  const [challengerItem, opponentItem] = [`item-${challenger}`, `item-${opponent}`];
  await run(
    `INSERT INTO ranked_match (id, seed, challengerId, opponentId, challengerItemId, challengerRevision, opponentItemId, opponentRevision, pairKey, engineVersion, replayJson, winner, verification, submittedAt) VALUES (?, ?, ?, ?, ?, 1, ?, 1, 'pair', '1', '{}', 'challenger', 'submitted', ?)`,
    id,
    seed,
    challenger,
    opponent,
    challengerItem,
    opponentItem,
    NOW,
  );
  await run(`INSERT INTO rating_ledger VALUES (?, ?, 1, 1200, 16, 0)`, id, challengerItem);
  await run(`INSERT INTO rating_ledger VALUES (?, ?, 1, 1200, -16, 0)`, id, opponentItem);
};

const countFor = (table: string, column: string, value: string) =>
  count(table, `${column} = ?`, value);

beforeAll(async () => {
  await prepareDatabase();
  await addUser(GONE);
  await addUser(STAYS);
  await insertAccountData(GONE, GONE);
  await insertAccountData(STAYS, STAYS);
  await insertMatch("match-stays-vs-gone", 1, [STAYS, GONE]);
  await insertMatch("match-gone-vs-stays", 2, [GONE, STAYS]);
  await run(
    `INSERT INTO report VALUES ('r-item', ?, 'item', ?, 'spam', ?)`,
    STAYS,
    "item-gone",
    NOW,
  );
  await run(
    `INSERT INTO report VALUES ('r-other', ?, 'item', ?, 'spam', ?)`,
    GONE,
    "item-stays",
    NOW,
  );
  await run(
    `INSERT INTO report VALUES ('r-handle', ?, 'handle', ?, 'abusive', ?)`,
    STAYS,
    GONE,
    NOW,
  );
  await run(
    `INSERT INTO report VALUES ('r-kept', ?, 'handle', ?, 'abusive', ?)`,
    STAYS,
    STAYS,
    NOW,
  );
  await run(`INSERT INTO takedown VALUES ('t-gone', 'item-gone', ?, 'abuse', 'takedown')`, NOW);
  await run(`INSERT INTO takedown VALUES ('t-stays', 'item-stays', ?, 'abuse', 'takedown')`, NOW);
});

describe("DELETE /api/me", () => {
  it("answers 401 auth.required without a session and deletes nothing", async () => {
    const response = await clientFor(undefined).remove("/api/me");
    expect(response.status).toBe(401);
    expect(await countFor("user", "id", GONE)).toBe(1);
  });

  it("leaves the account intact and retryable when D1 fails part way", async () => {
    await run(
      `CREATE TRIGGER fail_user_delete BEFORE DELETE ON "user" BEGIN SELECT RAISE(ABORT, 'boom'); END`,
    );
    const response = await clientFor(GONE).remove("/api/me");
    await run(`DROP TRIGGER fail_user_delete`);
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: { code: "deletion.failed" } });
    expect(await countFor("user", "id", GONE)).toBe(1);
    expect(await countFor("rating_ledger", "itemId", "item-gone")).toBe(2);
    expect(await countFor("takedown", "publishedId", "item-gone")).toBe(1);
  });

  it("deletes the account and everything it owns on retry", async () => {
    const response = await clientFor(GONE).remove("/api/me");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ deleted: true });
    for (const table of ["session", "account", "player", "strategy_version", "progress"]) {
      expect(await countFor(table, "userId", GONE)).toBe(0);
    }
    expect(await countFor("draft", "userId", GONE)).toBe(0);
    expect(await countFor("draft_version", "userId", GONE)).toBe(0);
    expect(await countFor("rate_event", "userId", GONE)).toBe(0);
  });

  it("removes every item, revision, source claim, and source owner of the account", async () => {
    expect(await countFor("published_item", "ownerId", GONE)).toBe(0);
    expect(await countFor("published_revision", "itemId", "item-gone")).toBe(0);
    expect(await countFor("source_claim", "itemId", "item-gone")).toBe(0);
    expect(await countFor("source_owner", "ownerId", GONE)).toBe(0);
  });

  it("removes the matches it challenged and the ledger rows of its revisions", async () => {
    expect(await countFor("ranked_match", "id", "match-gone-vs-stays")).toBe(0);
    expect(await countFor("rating_ledger", "itemId", "item-gone")).toBe(0);
    expect(await countFor("rating_ledger", "matchId", "match-gone-vs-stays")).toBe(0);
  });

  it("keeps the other challenger's match and its own ledger row when the opponent is deleted", async () => {
    const match = await rows(
      `SELECT opponentId FROM ranked_match WHERE id = ?`,
      "match-stays-vs-gone",
    );
    expect(match).toEqual([{ opponentId: null }]);
    expect(await countFor("rating_ledger", "itemId", "item-stays")).toBe(1);
  });

  it("removes reports and takedown records about its items and keeps the rest", async () => {
    expect(await countFor("report", "targetId", "item-gone")).toBe(0);
    expect(await countFor("takedown", "publishedId", "item-gone")).toBe(0);
    expect(await countFor("report", "targetId", "item-stays")).toBe(0);
    expect(await countFor("takedown", "publishedId", "item-stays")).toBe(1);
  });

  it("removes reports that name the deleted account's handle and keeps other handle reports", async () => {
    expect(await countFor("report", "targetId", GONE)).toBe(0);
    expect(await countFor("report", "id", "r-kept")).toBe(1);
  });
  it("leaves every record of other accounts untouched", async () => {
    expect(await countFor("user", "id", STAYS)).toBe(1);
    expect(await countFor("published_revision", "itemId", "item-stays")).toBe(1);
    expect(await countFor("source_claim", "itemId", "item-stays")).toBe(1);
    expect(await countFor("draft_version", "userId", STAYS)).toBe(1);
  });
});
