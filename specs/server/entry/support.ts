import { applyD1Migrations, env } from "cloudflare:test";
import { AuthBuilder } from "@src/server/auth/builder";
import worker from "@src/server/entry/worker";
import { SystemIdSource } from "@src/server/platform/id-source";
import { googleProviderDouble } from "../auth/google-provider-double";
import { type CookieJar, completeSignIn, cookieHeader } from "../auth/sign-in-flow";
import { authEnvironment } from "../auth/spec-environment";
import { repositoryMigrations } from "../db/migrations";

export const ORIGIN = "https://jsarena.test";

export type Player = { readonly cookie: string; readonly subject: string };

export type Reply = { readonly status: number; readonly body: Record<string, unknown> };

export type Request = {
  readonly method?: string;
  readonly path: string;
  readonly player?: Player | undefined;
  readonly body?: unknown;
  readonly headers?: Record<string, string>;
};

export const prepareDatabase = () => applyD1Migrations(env.DB, repositoryMigrations());

export async function signIn(subject: string): Promise<Player> {
  const jar: CookieJar = new Map();
  await completeSignIn(
    new AuthBuilder(authEnvironment, new SystemIdSource()).build(googleProviderDouble({ subject })),
    jar,
  );
  return { cookie: cookieHeader(jar), subject };
}

export function requestOf(call: Request): globalThis.Request {
  const headers: Record<string, string> = { Origin: ORIGIN, "Content-Type": "application/json" };
  if (call.player !== undefined) {
    headers.Cookie = call.player.cookie;
  }
  const method = call.method ?? "GET";
  const bodiless = call.body === undefined || method === "GET";
  const payload = bodiless ? {} : { body: JSON.stringify(call.body) };
  const init = { method, headers: { ...headers, ...call.headers }, ...payload };
  return new globalThis.Request(`${ORIGIN}${call.path}`, init);
}

export async function sendTo(environment: unknown, call: Request): Promise<Reply> {
  const response = await worker.fetch(requestOf(call), environment as typeof env);
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

export const send = (call: Request) => sendTo(env, call);

export async function claimHandle(player: Player, handle: string): Promise<Reply> {
  return send({ method: "PUT", path: "/api/me/handle", player, body: { handle } });
}

export async function count(table: string, where = "1 = 1", ...values: unknown[]) {
  const statement = env.DB.prepare(`SELECT COUNT(*) AS total FROM "${table}" WHERE ${where}`);
  return (await statement.bind(...values).first<number>("total")) ?? Number.NaN;
}

export async function clearAll() {
  await env.DB.batch(
    ["rate_event", "player", "session", "account", "user"].map((name) =>
      env.DB.prepare(`DELETE FROM "${name}"`),
    ),
  );
}

export const publishBody = (source: string, overrides: Record<string, unknown> = {}) => ({
  versionId: "version-1",
  language: "javascript",
  source,
  displayName: "Spec Bot",
  description: "",
  appearance: {
    seed: 7,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  forkSource: null,
  visibility: "public",
  ...overrides,
});

export async function publishedBy(player: Player, source: string): Promise<string> {
  const reply = await send({
    method: "POST",
    path: "/api/published",
    player,
    body: publishBody(source),
  });
  return reply.body.itemId as string;
}

export async function playerWithHandle(subject: string, handle: string): Promise<Player> {
  const player = await signIn(subject);
  await claimHandle(player, handle);
  return player;
}

export function failingDatabase(tableName: string): D1Database {
  const real = env.DB;
  const handler: ProxyHandler<D1Database> = {
    get(target, property) {
      if (property === "prepare") {
        return (sql: string) => {
          if (sql.includes(tableName)) {
            throw new Error(`no such table: ${tableName}`);
          }
          return target.prepare(sql);
        };
      }
      const value = Reflect.get(target, property);
      return typeof value === "function" ? value.bind(target) : value;
    },
  };
  return new Proxy(real, handler);
}

export function environmentWithout(key: keyof typeof env): typeof env {
  const kept = Object.entries(env).filter(([name]) => name !== key);
  return Object.fromEntries(kept) as typeof env;
}
