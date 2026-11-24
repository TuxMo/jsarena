import { applyD1Migrations, env } from "cloudflare:test";
import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { Platform, type Sources } from "@src/server/platform/platform";
import { repositoryMigrations } from "../db/migrations";

export const START = 1_700_000_000_000;
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const PLAYER_ACTOR = "player";
export const RIVAL_ACTOR = "rival";
const SOURCE = 'function decide() { return { type: "wait" }; }';

type BotOptions = {
  readonly current?: number;
  readonly visibility?: string;
  readonly lifecycle?: string;
  readonly moderation?: string;
};

const run = (sql: string, ...values: unknown[]) => env.DB.prepare(sql).bind(...values);

export async function prepareDatabase() {
  await applyD1Migrations(env.DB, repositoryMigrations());
}

export async function clearData() {
  await run(`DELETE FROM "user"`).run();
}

export async function seedUser(id: string, handle: string | null = null, status = "active") {
  await run(
    `INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`,
    id,
    `${id}@example.test`,
    START,
    START,
  ).run();
  await run(
    `INSERT INTO player (userId, handle, handleKey, status, createdAt) VALUES (?, ?, ?, ?, ?)`,
    id,
    handle,
    handle,
    status,
    START,
  ).run();
}

export async function seedAccountWithoutPlayer(id: string) {
  await run(
    `INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`,
    id,
    `${id}@example.test`,
    START,
    START,
  ).run();
}

export async function seedBot(itemId: string, ownerId: string, options: BotOptions = {}) {
  const {
    current = 1,
    visibility = "public",
    lifecycle = "active",
    moderation = "visible",
  } = options;
  await run(
    `INSERT INTO published_item (id, ownerId, displayName, displayNameKey, description, appearanceJson, visibility, lifecycle, moderation, moderationReason, currentRevision, createdAt, updatedAt) VALUES (?, ?, ?, ?, '', '{}', ?, ?, ?, NULL, ?, ?, ?)`,
    itemId,
    ownerId,
    `Bot ${itemId}`,
    `bot ${itemId}`,
    visibility,
    lifecycle,
    moderation,
    current,
    START,
    START,
  ).run();
  for (let revision = 1; revision <= current; revision += 1) {
    await seedRevision(itemId, revision);
  }
}

export async function seedRevision(itemId: string, revision: number) {
  await run(
    `INSERT INTO published_revision (itemId, number, language, source, sourceHash, forkItemId, forkRevision, publishedAt) VALUES (?, ?, 'javascript', ?, ?, NULL, NULL, ?)`,
    itemId,
    revision,
    `${SOURCE} // ${itemId} r${revision}`,
    `${itemId}-${revision}`,
    START,
  ).run();
}

export async function republish(itemId: string, revision: number) {
  await seedRevision(itemId, revision);
  await run(`UPDATE published_item SET currentRevision = ? WHERE id = ?`, revision, itemId).run();
}

export async function setRating(itemId: string, revision: number, rating: number) {
  await run(
    `UPDATE published_revision SET rating = ? WHERE itemId = ? AND number = ?`,
    rating,
    itemId,
    revision,
  ).run();
}

export async function setLifecycle(itemId: string, value: string) {
  await run(`UPDATE published_item SET lifecycle = ? WHERE id = ?`, value, itemId).run();
}

export async function setModeration(itemId: string, value: string) {
  await run(`UPDATE published_item SET moderation = ? WHERE id = ?`, value, itemId).run();
}

export async function seedChallengeEvents(userId: string, times: readonly number[]) {
  for (const [index, at] of times.entries()) {
    await run(
      `INSERT INTO rate_event (id, userId, bucket, at) VALUES (?, ?, 'challenge', ?)`,
      `event-${userId}-${index}`,
      userId,
      at,
    ).run();
  }
}

export async function seedPairMatches(
  pairKey: string,
  challengerId: string,
  times: readonly number[],
) {
  for (const [index, at] of times.entries()) {
    await run(
      `INSERT INTO ranked_match (id, challengeId, seed, challengerId, opponentId, challengerItemId, challengerRevision, opponentItemId, opponentRevision, pairKey, engineVersion, replayJson, winner, verification, submittedAt) VALUES (?, NULL, ?, ?, NULL, 'x', 1, NULL, NULL, ?, '1', '{}', 'draw', 'submitted', ?)`,
      `old-match-${pairKey}-${index}`,
      -1 - index,
      challengerId,
      pairKey,
      at,
    ).run();
  }
}

export async function ratingOf(itemId: string, revision: number): Promise<number> {
  const row = await run(
    `SELECT rating FROM published_revision WHERE itemId = ? AND number = ?`,
    itemId,
    revision,
  ).first<number>("rating");
  return row ?? Number.NaN;
}

export async function countOf(table: string): Promise<number> {
  const total = await env.DB.prepare(`SELECT COUNT(*) AS total FROM ${table}`).first<number>(
    "total",
  );
  return total ?? Number.NaN;
}

export async function rowsOf<Row>(sql: string, ...values: unknown[]): Promise<Row[]> {
  const { results } = await run(sql, ...values).all<Row>();
  return results;
}

export function fixedSources(clock: { now: number }, firstSeed = 1_000): Sources {
  let issuedIds = 0;
  let issuedSeeds = 0;
  return {
    clock: { now: () => clock.now },
    ids: {
      newId: () => {
        issuedIds += 1;
        return `id-${issuedIds}`;
      },
    },
    seeds: {
      newSeed: () => {
        issuedSeeds += 1;
        return firstSeed + issuedSeeds;
      },
    },
  };
}

export const platformOf = (sources: Sources): Platform => new Platform(env, sources);
export function wireReplay(seed: number, winnerId: string | null = PLAYER_ACTOR) {
  const winner = winnerId === null ? {} : { winnerId };
  const reason = winnerId === null ? "equal-health" : "last-standing";
  const replay = { ...specDuelReplay([blockedNorth(1)]), seed, verdict: { ...winner, reason } };
  return JSON.parse(JSON.stringify(replay)) as Record<string, unknown>;
}
