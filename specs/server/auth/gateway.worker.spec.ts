import { env } from "cloudflare:workers";
import { AuthBuilder } from "@src/server/auth/builder";
import { AuthGateway } from "@src/server/auth/gateway";
import { SystemIdSource } from "@src/server/platform/id-source";
import { beforeAll, describe, expect, it } from "vitest";
import { applyAuthTables } from "./auth-tables";
import { googleProviderDouble } from "./google-provider-double";
import { absorbCookies, type CookieJar, completeSignIn, send } from "./sign-in-flow";
import { authEnvironment } from "./spec-environment";

const auth = new AuthBuilder(authEnvironment, new SystemIdSource()).build(
  googleProviderDouble({ subject: "subject-gateway" }),
);
const served = new AuthGateway(auth);
const gateway = { handler: (request: Request) => served.handle(request) };
async function sessionToken(): Promise<string> {
  const row = await env.DB.prepare(
    `SELECT token FROM "session" ORDER BY createdAt DESC LIMIT 1`,
  ).first<string>("token");
  return row ?? "";
}
async function signedIn(): Promise<CookieJar> {
  const jar: CookieJar = new Map();
  await completeSignIn(gateway, jar);
  return jar;
}
beforeAll(async () => {
  await applyAuthTables(env.DB);
});
describe("AuthGateway", () => {
  it("serves get-session with the user id and expiry and no token", async () => {
    const jar = await signedIn();
    const response = await send(gateway, "/api/auth/get-session", { method: "GET", jar });
    const text = await response.text();
    expect(JSON.parse(text)).toMatchObject({
      user: { id: expect.any(String) },
      session: { expiresAt: expect.any(String) },
    });
    expect(text).not.toContain(await sessionToken());
  });
  it("keeps the session token out of every served response body", async () => {
    const jar = await signedIn();
    const token = await sessionToken();
    const start = await send(gateway, "/api/auth/sign-in/social", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider: "google", callbackURL: "/" }),
      jar,
    });
    const signOut = await send(gateway, "/api/auth/sign-out", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      jar,
    });
    absorbCookies(jar, signOut);
    const bodies = [await start.text(), await signOut.text()];
    expect(bodies.join("")).not.toContain(token);
  });
  it("answers not-found for an auth endpoint that returns tokens", async () => {
    const jar = await signedIn();
    const response = await send(gateway, "/api/auth/list-sessions", { method: "GET", jar });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: "not-found" } });
  });
  it("answers not-found for a served path with the wrong method", async () => {
    const response = await send(gateway, "/api/auth/sign-out", { method: "GET" });
    expect(response.status).toBe(404);
  });
});
