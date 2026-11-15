import { applyD1Migrations, env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { DeletionRoutes } from "@src/server/accounts/deletion-routes";
import { AccountRoutes } from "@src/server/accounts/routes";
import { Access } from "@src/server/app/access/access";
import type { Guard } from "@src/server/app/access/policy";
import { ApplicationAssembly } from "@src/server/app/assembly";
import { Endpoints } from "@src/server/app/endpoints";
import { FailureReporter } from "@src/server/app/failure-reporter";
import type { Environment } from "@src/server/entry/environment";
import { ServerLogger } from "@src/server/logging/logger";
import { repositoryMigrations } from "../db/migrations";

const ORIGIN = "https://jsarena.test";
const JSON_HEADERS = { Origin: ORIGIN, "Content-Type": "application/json" };
const NOW = 1_700_000_000_000;

export type Client = {
  get(path: string): Promise<Response>;
  put(path: string, body: unknown): Promise<Response>;
  remove(path: string): Promise<Response>;
};

export const prepareDatabase = () => applyD1Migrations(env.DB, repositoryMigrations());

export const run = (query: string, ...values: unknown[]) =>
  env.DB.prepare(query)
    .bind(...values)
    .run();

export async function rows<Row>(query: string, ...values: unknown[]): Promise<Row[]> {
  const { results } = await env.DB.prepare(query)
    .bind(...values)
    .all<Row>();
  return results;
}

export async function count(table: string, where = "1 = 1", ...values: unknown[]) {
  const [row] = await rows<{ total: number }>(
    `SELECT COUNT(*) AS total FROM "${table}" WHERE ${where}`,
    ...values,
  );
  return row?.total ?? -1;
}

export const addUser = (id: string) =>
  run(`INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`, id, `${id}@x.invalid`, NOW, NOW);

export const addPlayer = (userId: string, handle: string | null, status = "active") =>
  run(
    `INSERT INTO player (userId, handle, handleKey, status, createdAt) VALUES (?, ?, ?, ?, ?)`,
    userId,
    handle,
    handle,
    status,
    NOW,
  );

export const handleOf = async (userId: string) =>
  (await rows<{ handle: string | null }>(`SELECT handle FROM player WHERE userId = ?`, userId))[0]
    ?.handle;

export function clientFor(userId: string | undefined): Client {
  const session: Guard = {
    principalOf: async () => (userId === undefined ? undefined : AccountId.parse(userId)),
  };
  const access = new Access(session, { principalOf: async () => undefined });
  const logger = ServerLogger.writingTo(() => undefined).logger();
  const routes = [new AccountRoutes(access), new DeletionRoutes(access)];
  const endpoints = new Endpoints(routes.flatMap((set) => set.routes()));
  const app = new ApplicationAssembly(endpoints, FailureReporter.standard(logger)).build();
  const environment: Environment = { DB: env.DB, ASSETS: env.ASSETS };
  const send = async (path: string, init: RequestInit) =>
    app.fetch(new Request(`${ORIGIN}${path}`, init), environment);
  return {
    get: (path) => send(path, { method: "GET" }),
    put: (path, body) =>
      send(path, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify(body) }),
    remove: (path) => send(path, { method: "DELETE", headers: JSON_HEADERS }),
  };
}
