import { env } from "cloudflare:workers";
import { EnvironmentAuth } from "@src/server/auth/environment-auth";
import { SessionGuard } from "@src/server/auth/session-guard";
import type { Environment } from "@src/server/entry/environment";
import { beforeAll, describe, expect, it } from "vitest";
import { environmentWithout, signIn } from "../entry/support";
import { applyAuthTables } from "./auth-tables";

const guard = new SessionGuard(EnvironmentAuth.standard());
const sessionGuard = (request: Request, environment: Environment) =>
  guard.principalOf(request, environment);
const request = (cookie?: string) =>
  new Request("https://jsarena.test/api/me", cookie === undefined ? {} : { headers: { cookie } });

async function userIdOf(subject: string) {
  const row = await env.DB.prepare(`SELECT userId FROM account WHERE accountId = ?`)
    .bind(subject)
    .first<string>("userId");
  return row ?? "";
}

beforeAll(async () => {
  await applyAuthTables(env.DB);
});

describe("SessionGuard", () => {
  it("names the signed-in user as the principal subject", async () => {
    const player = await signIn("subject-guard-real");
    const principal = await sessionGuard(request(player.cookie), env);
    expect(principal?.value()).toBe(await userIdOf("subject-guard-real"));
  });

  it("finds no principal without a session cookie", async () => {
    expect(await sessionGuard(request(), env)).toBeUndefined();
  });

  it("finds no principal for a cookie that names no session", async () => {
    const forged = "__Secure-better-auth.session_token=forged.signature";
    expect(await sessionGuard(request(forged), env)).toBeUndefined();
  });

  it("finds no principal once the session expired", async () => {
    const player = await signIn("subject-guard-expired");
    await env.DB.prepare(`UPDATE "session" SET expiresAt = 1`).run();
    expect(await sessionGuard(request(player.cookie), env)).toBeUndefined();
  });

  it("finds no principal after sign-out deleted the session", async () => {
    const player = await signIn("subject-guard-signed-out");
    await env.DB.prepare(`DELETE FROM "session"`).run();
    expect(await sessionGuard(request(player.cookie), env)).toBeUndefined();
  });

  it("fails closed when auth is not configured", async () => {
    const unconfigured = environmentWithout("BETTER_AUTH_SECRET");
    await expect(sessionGuard(request(), unconfigured)).rejects.toThrow("auth is not configured");
  });
});
