import { applyD1Migrations, env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { Access } from "@src/server/app/access/access";
import type { Guard } from "@src/server/app/access/policy";
import { ApplicationAssembly } from "@src/server/app/assembly";
import { Endpoints } from "@src/server/app/endpoints";
import { FailureReporter } from "@src/server/app/failure-reporter";
import { ServerLogger } from "@src/server/logging/logger";
import { DraftRoutes } from "@src/server/sync/draft-routes";
import { ProgressRoutes } from "@src/server/sync/progress-routes";
import { VersionRoutes } from "@src/server/sync/version-routes";
import { repositoryMigrations } from "../db/migrations";

export const ORIGIN = "https://jsarena.test";
export const HASH = "a".repeat(64);
export const logLines: string[] = [];
const USER_HEADER = "X-Spec-User";
const NOW = 1_000;
let accountCounter = 0;

const session: Guard = {
  principalOf: async (request) => {
    const subject = request.headers.get(USER_HEADER);
    return subject === null ? undefined : AccountId.parse(subject);
  },
};
const access = new Access(session, { principalOf: async () => undefined });
const endpoints = new Endpoints([
  ...new VersionRoutes(access).routes(),
  ...new DraftRoutes(access).routes(),
  ...new ProgressRoutes(access).routes(),
]);
const logger = ServerLogger.writingTo((line) => logLines.push(line)).logger();
const app = new ApplicationAssembly(endpoints, FailureReporter.standard(logger)).build();

export type Send = (path: string, init?: RequestInit) => Promise<Response>;

export function syncApi(database: D1Database = env.DB): Send {
  const environment = { DB: database, ASSETS: env.ASSETS };
  return async (path, init) => app.fetch(new Request(`${ORIGIN}${path}`, init), environment);
}

export async function prepareDatabase(): Promise<void> {
  await applyD1Migrations(env.DB, repositoryMigrations());
}

export async function createAccount(): Promise<string> {
  accountCounter += 1;
  const id = `account-${accountCounter}`;
  await env.DB.prepare(`INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`)
    .bind(id, `${id}@example.test`, NOW, NOW)
    .run();
  return id;
}

function jsonBody(body: unknown): RequestInit {
  return body === undefined ? {} : { body: JSON.stringify(body) };
}

export function asUser(user: string, method = "GET", body?: unknown): RequestInit {
  const headers = { [USER_HEADER]: user, Origin: ORIGIN, "Content-Type": "application/json" };
  return { method, headers, ...jsonBody(body) };
}

export function anonymous(method = "GET", body?: unknown): RequestInit {
  const headers = { Origin: ORIGIN, "Content-Type": "application/json" };
  return { method, headers, ...jsonBody(body) };
}

export function versionBody(overrides: Record<string, unknown> = {}) {
  return {
    language: "javascript",
    source: "return { type: 'wait' };",
    metadata: {},
    contentHash: HASH,
    savedAt: 1_000,
    ...overrides,
  };
}

export async function uploadVersion(
  send: Send,
  user: string,
  id: string,
  overrides: Record<string, unknown> = {},
): Promise<Response> {
  return send(`/api/versions/${id}`, asUser(user, "PUT", versionBody(overrides)));
}

export async function rowCount(table: string, user?: string): Promise<number> {
  const clause = user === undefined ? "" : ` WHERE userId = '${user}'`;
  const statement = `SELECT COUNT(*) AS total FROM ${table}${clause}`;
  return (await env.DB.prepare(statement).first<number>("total")) ?? -1;
}

export function interferingDatabase(
  statementPrefix: string,
  interfere: () => Promise<void>,
  times = Number.POSITIVE_INFINITY,
): D1Database {
  let remaining = times;
  const wrap = (real: D1PreparedStatement) => ({
    bind(...values: unknown[]) {
      const bound = real.bind(...values);
      const run = async () => {
        remaining -= 1;
        await interfere();
        return bound.run();
      };
      return { run };
    },
  });
  return databaseWith({
    prepare(sql: string) {
      const real = env.DB.prepare(sql);
      const interferes = sql.startsWith(statementPrefix) && remaining > 0;
      return (interferes ? wrap(real) : real) as D1PreparedStatement;
    },
  } as Partial<D1Database>);
}

export function databaseWith(overrides: Partial<D1Database>): D1Database {
  const handler: ProxyHandler<D1Database> = {
    get(target, property) {
      if (property in overrides) {
        return overrides[property as keyof D1Database];
      }
      const value = Reflect.get(target, property);
      return typeof value === "function" ? value.bind(target) : value;
    },
  };
  return new Proxy(env.DB, handler);
}
