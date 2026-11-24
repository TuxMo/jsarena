import { applyD1Migrations, env } from "cloudflare:test";
import fc from "fast-check";
import { repositoryMigrations } from "../../server/db/migrations";

const NOW = 1_000;
const DEFAULT_RATING = 1200;

export type Seeded = {
  readonly id: string;
  readonly ownerId: string;
  readonly name?: string;
  readonly rating?: number;
  readonly createdAt?: number;
  readonly visibility?: string;
  readonly lifecycle?: string;
  readonly moderation?: string;
  readonly currentRevision?: number;
  readonly revisionRatings?: readonly number[];
  readonly ranked?: boolean;
};

let matchSeed = 0;

const run = (sql: string, ...values: unknown[]) => env.DB.prepare(sql).bind(...values);

export function migrate() {
  return applyD1Migrations(env.DB, repositoryMigrations());
}

export function clearAll() {
  return env.DB.batch([run(`DELETE FROM "user"`)]);
}

export function seedPlayer(id: string, status = "active", handle: string | null = `h-${id}`) {
  return env.DB.batch([
    run(
      `INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`,
      id,
      `${id}@example.test`,
      NOW,
      NOW,
    ),
    run(
      `INSERT INTO player (userId, handle, handleKey, status, createdAt) VALUES (?, ?, ?, ?, ?)`,
      id,
      handle,
      handle,
      status,
      NOW,
    ),
  ]);
}

function revisionStatements(bot: Seeded) {
  const ratings = bot.revisionRatings ?? [bot.rating ?? DEFAULT_RATING];
  return ratings.map((rating, index) =>
    run(
      `INSERT INTO published_revision (itemId, number, language, source, sourceHash, rating, publishedAt) VALUES (?, ?, 'javascript', 'x', ?, ?, ?)`,
      bot.id,
      index + 1,
      `${bot.id}-${index + 1}`,
      rating,
      NOW,
    ),
  );
}

function rankingStatements(bot: Seeded) {
  if (bot.ranked === false) {
    return [];
  }
  const revision = bot.currentRevision ?? bot.revisionRatings?.length ?? 1;
  const matchId = `match-${bot.id}`;
  matchSeed += 1;
  return [
    run(
      `INSERT INTO ranked_match (id, seed, challengerId, challengerItemId, challengerRevision, pairKey, engineVersion, replayJson, winner, verification, submittedAt) VALUES (?, ?, ?, ?, ?, ?, '1', '{}', 'challenger', 'verified', ?)`,
      matchId,
      matchSeed,
      bot.ownerId,
      bot.id,
      revision,
      bot.id,
      NOW,
    ),
    run(
      `INSERT INTO rating_ledger (matchId, itemId, revision, before, delta, voided) VALUES (?, ?, ?, 1200, 0, 0)`,
      matchId,
      bot.id,
      revision,
    ),
  ];
}

export function seedBot(bot: Seeded) {
  const revisions = bot.revisionRatings?.length ?? 1;
  const created = bot.createdAt ?? NOW;
  return env.DB.batch([
    run(
      `INSERT INTO published_item (id, ownerId, displayName, displayNameKey, description, appearanceJson, visibility, lifecycle, moderation, currentRevision, createdAt, updatedAt) VALUES (?, ?, ?, ?, '', '{}', ?, ?, ?, ?, ?, ?)`,
      bot.id,
      bot.ownerId,
      bot.name ?? `Bot ${bot.id}`,
      bot.name?.toLowerCase() ?? `bot ${bot.id}`,
      bot.visibility ?? "public",
      bot.lifecycle ?? "active",
      bot.moderation ?? "visible",
      bot.currentRevision ?? revisions,
      created,
      created,
    ),
    ...revisionStatements(bot),
    ...rankingStatements(bot),
  ]);
}

export function setCurrentRevision(itemId: string, revision: number) {
  return run(`UPDATE published_item SET currentRevision = ? WHERE id = ?`, revision, itemId).run();
}

const botStates = {
  listed: {},
  unpublished: { lifecycle: "unpublished" },
  hidden: { moderation: "hidden" },
  takenDown: { moderation: "taken_down" },
  private: { visibility: "private" },
};

export type LadderBot = {
  readonly id: string;
  readonly ownerId: string;
  readonly rating: number;
  readonly createdAt: number;
  readonly state: keyof typeof botStates;
};

export const ladderBots = fc.uniqueArray(
  fc.record({
    id: fc.stringMatching(/^[a-z]{1,3}$/),
    ownerId: fc.constantFrom("one", "two"),
    rating: fc.integer({ min: 1195, max: 1205 }),
    createdAt: fc.integer({ min: 1, max: 3 }),
    state: fc.constantFrom(...(Object.keys(botStates) as LadderBot["state"][])),
  }),
  { selector: (bot) => bot.id, maxLength: 20 },
);

export async function seedLadder(bots: readonly LadderBot[]) {
  await clearAll();
  await seedPlayer("one");
  await seedPlayer("two");
  for (const { state, ...fields } of bots) {
    await seedBot({ ...fields, ...botStates[state] });
  }
}
