import { env } from "cloudflare:workers";
import { EnvironmentAuth } from "@src/server/auth/environment-auth";
import type { Environment } from "@src/server/entry/environment";
import { beforeAll, describe, expect, it } from "vitest";
import { environmentWithout } from "../entry/support";
import { applyAuthTables } from "./auth-tables";
import { unsignedIdToken } from "./google/id-token";
import { type CookieJar, completeSignIn, send, startSignIn } from "./sign-in-flow";
import { authEnvironment, count } from "./spec-environment";

type Recorded = { url: string; body: URLSearchParams };
const calls: Recorded[] = [];
const idToken = unsignedIdToken({
  sub: "google-subject-1",
  aud: authEnvironment.GOOGLE_CLIENT_ID,
  email: "ada@example.com",
});
const fetcher = (async (url: RequestInfo | URL, init?: RequestInit) => {
  calls.push({ url: String(url), body: new URLSearchParams(String(init?.body)) });
  return Response.json({ access_token: "a", id_token: idToken, refresh_token: "r" });
}) as typeof fetch;
const shared = EnvironmentAuth.standard();
const authFor = (environment: Environment) => shared.authFor(environment);
const AUTH_KEYS = [
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
] as const;

describe("EnvironmentAuth.authFor", () => {
  it("builds one Better Auth instance per environment object", () => {
    const environment = { ...env };
    expect(authFor(environment)).toBe(authFor(environment));
  });

  it("builds a separate instance for another environment object", () => {
    expect(authFor({ ...env })).not.toBe(authFor({ ...env }));
  });

  it.each(AUTH_KEYS)("refuses an environment without %s", (key) => {
    expect(() => authFor(environmentWithout(key))).toThrow("auth is not configured");
  });
});

const auth = new EnvironmentAuth(fetcher).authFor(env);
beforeAll(async () => {
  await applyAuthTables(env.DB);
});
describe("EnvironmentAuth with a Google provider", () => {
  it("sends the player to Google asking only for openid with a PKCE challenge", async () => {
    const authorization = await startSignIn(auth, new Map());
    expect(authorization.origin + authorization.pathname).toBe(
      "https://accounts.google.com/o/oauth2/v2/auth",
    );
    expect(authorization.searchParams.get("scope")).toBe("openid");
    expect(authorization.searchParams.get("code_challenge")).toMatch(/\S/);
  });
  it("signs in with the id token subject and sends the verifier and redirect at exchange", async () => {
    const jar: CookieJar = new Map();
    await completeSignIn(auth, jar);
    const response = await send(auth, "/api/auth/get-session", { method: "GET", jar });
    expect(await response.json()).toMatchObject({ user: { id: expect.any(String) } });
    expect(calls[0]?.body.get("code_verifier")).toMatch(/\S/);
    expect(calls[0]?.body.get("redirect_uri")).toContain("https://jsarena.test/api/auth/");
    expect(await count("account")).toBe(1);
  });
});
