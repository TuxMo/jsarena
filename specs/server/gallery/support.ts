import { applyD1Migrations, env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { Access } from "@src/server/app/access/access";
import type { Guard } from "@src/server/app/access/policy";
import { ApplicationAssembly } from "@src/server/app/assembly";
import { Endpoints } from "@src/server/app/endpoints";
import { FailureReporter } from "@src/server/app/failure-reporter";
import { BrowseRoutes } from "@src/server/gallery/browse-routes";
import { ItemRoutes } from "@src/server/gallery/item-routes";
import { PublishRoutes } from "@src/server/gallery/publish-routes";
import { ServerLogger } from "@src/server/logging/logger";
import { repositoryMigrations } from "../db/migrations";

export const ORIGIN = "https://jsarena.test";
export const PLAYER_HEADER = "x-player";
export const APPEARANCE = {
  seed: 7,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
export const NOW = 1_700_000_000_000;

const session: Guard = {
  principalOf: async (request) => {
    const subject = request.headers.get(PLAYER_HEADER);
    return subject === null ? undefined : AccountId.parse(subject);
  },
};
const access = new Access(session, { principalOf: async () => undefined });
const endpoints = new Endpoints([
  ...new BrowseRoutes(access).routes(),
  ...new PublishRoutes(access).routes(),
  ...new ItemRoutes(access).routes(),
]);
const logger = ServerLogger.writingTo(() => undefined).logger();
const app = new ApplicationAssembly(endpoints, FailureReporter.standard(logger)).build();

export type Sent = { readonly status: number; readonly body: Record<string, unknown> };

export type Call = {
  readonly method?: string;
  readonly path: string;
  readonly player?: string | undefined;
  readonly body?: unknown;
};

export async function send(call: Call): Promise<Sent> {
  const headers: Record<string, string> = { Origin: ORIGIN, "Content-Type": "application/json" };
  if (call.player !== undefined) {
    headers[PLAYER_HEADER] = call.player;
  }
  const payload = call.body === undefined ? {} : { body: JSON.stringify(call.body) };
  const init = { method: call.method ?? "GET", headers, ...payload };
  const response = await app.fetch(new Request(`${ORIGIN}${call.path}`, init), env);
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

export const prepareDatabase = () => applyD1Migrations(env.DB, repositoryMigrations());

const run = (sql: string, ...values: unknown[]) => env.DB.prepare(sql).bind(...values);

export async function seedPlayer(id: string, handle: string | null = id, status = "active") {
  await env.DB.batch([
    run(
      `INSERT OR IGNORE INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`,
      id,
      `${id}@example.test`,
      NOW,
      NOW,
    ),
    run(
      `INSERT OR REPLACE INTO player (userId, handle, handleKey, status, createdAt) VALUES (?, ?, ?, ?, ?)`,
      id,
      handle,
      handle,
      status,
      NOW,
    ),
  ]);
}

export type SeedItem = {
  readonly id: string;
  readonly ownerId: string;
  readonly displayName?: string;
  readonly hash?: string;
  readonly source?: string;
  readonly description?: string;
  readonly silhouette?: "blob" | "goblin" | "ghost";
  readonly createdAt?: number;
  readonly rating?: number;
  readonly visibility?: string;
  readonly lifecycle?: string;
  readonly moderation?: string;
  readonly fork?: { readonly itemId: string; readonly revision: number };
  readonly verified?: boolean;
};

let matchSeed = 10_000;

export async function seedItem(item: SeedItem) {
  const hash = item.hash ?? `hash-${item.id}`;
  const displayName = item.displayName ?? `Bot ${item.id}`;
  const appearance = {
    ...APPEARANCE,
    recipe: { ...APPEARANCE.recipe, silhouette: item.silhouette ?? APPEARANCE.recipe.silhouette },
  };
  await env.DB.batch([
    run(
      `INSERT INTO published_item (id, ownerId, displayName, displayNameKey, description, appearanceJson, visibility, lifecycle, moderation, moderationReason, currentRevision, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 1, ?, ?)`,
      item.id,
      item.ownerId,
      displayName,
      displayName.trim().toLowerCase(),
      item.description ?? "",
      JSON.stringify(appearance),
      item.visibility ?? "public",
      item.lifecycle ?? "active",
      item.moderation ?? "visible",
      item.createdAt ?? NOW,
      NOW,
    ),
    run(
      `INSERT INTO published_revision (itemId, number, language, source, sourceHash, forkItemId, forkRevision, rating, publishedAt) VALUES (?, 1, 'javascript', ?, ?, ?, ?, ?, ?)`,
      item.id,
      item.source ?? `return { type: "wait" };`,
      hash,
      item.fork?.itemId ?? null,
      item.fork?.revision ?? null,
      item.rating ?? 1200,
      NOW,
    ),
    run(
      `INSERT OR IGNORE INTO source_owner (language, sourceHash, ownerId) VALUES ('javascript', ?, ?)`,
      hash,
      item.ownerId,
    ),
    run(
      `INSERT INTO source_claim (language, sourceHash, ownerId, itemId, revision) VALUES ('javascript', ?, ?, ?, 1)`,
      hash,
      item.ownerId,
      item.id,
    ),
  ]);
  if (item.verified === true) {
    await seedVerified(item);
  }
}

async function seedVerified(item: SeedItem) {
  matchSeed += 1;
  await env.DB.batch([
    run(
      `INSERT INTO ranked_match (id, seed, challengerId, challengerItemId, challengerRevision, pairKey, engineVersion, replayJson, winner, verification, submittedAt) VALUES (?, ?, ?, ?, 1, ?, '1', '{}', 'challenger', 'verified', ?)`,
      `match-${item.id}`,
      matchSeed,
      item.ownerId,
      item.id,
      item.id,
      NOW,
    ),
    run(
      `INSERT INTO rating_ledger (matchId, itemId, revision, before, delta, voided) VALUES (?, ?, 1, 1200, 0, 0)`,
      `match-${item.id}`,
      item.id,
    ),
  ]);
}

export async function count(table: string, where = "1 = 1", ...values: unknown[]) {
  const row = await env.DB.prepare(`SELECT COUNT(*) AS total FROM "${table}" WHERE ${where}`)
    .bind(...values)
    .first<number>("total");
  return row ?? 0;
}

export async function clearAll() {
  const tables = [
    "rating_ledger",
    "ranked_match",
    "source_claim",
    "source_owner",
    "published_revision",
    "published_item",
  ];
  const extra = ["rate_event", "player"];
  const names = [...tables, ...extra];
  await env.DB.batch(names.map((name) => env.DB.prepare(`DELETE FROM ${name}`)));
}

export async function recordPublishEvents(userId: string, times: readonly number[]) {
  await env.DB.batch(
    times.map((at, index) =>
      run(
        `INSERT INTO rate_event (id, userId, bucket, at) VALUES (?, ?, 'publish', ?)`,
        `${userId}-event-${index}-${at}`,
        userId,
        at,
      ),
    ),
  );
}

export const publishBody = (overrides: Record<string, unknown> = {}) => ({
  versionId: "version-1",
  language: "javascript",
  source: `return { type: "wait" };`,
  displayName: "Spec Bot",
  description: "Guards the center.",
  appearance: APPEARANCE,
  forkSource: null,
  visibility: "public",
  ...overrides,
});
