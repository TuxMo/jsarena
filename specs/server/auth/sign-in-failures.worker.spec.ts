import { env } from "cloudflare:workers";
import { AuthBuilder } from "@src/server/auth/builder";
import { SystemIdSource } from "@src/server/platform/id-source";
import { beforeAll, describe, expect, it } from "vitest";
import { applyAuthTables } from "./auth-tables";
import { googleProviderDouble, NEVER } from "./google-provider-double";
import { type CookieJar, completeSignIn, denySignIn } from "./sign-in-flow";
import { authEnvironment, count } from "./spec-environment";

const PROFILE = { subject: "subject-failure" };
const TEN_SECONDS = 10_000;
const NO_COOKIE = "";
function sessionCookieOf(response: Response): string {
  const cookies = response.headers.getSetCookie();
  return cookies.find((cookie) => cookie.includes("session_token")) ?? NO_COOKIE;
}
async function expectNoSession(response: Response, jar: CookieJar): Promise<void> {
  expect(sessionCookieOf(response)).toBe(NO_COOKIE);
  expect([...jar.keys()].filter((name) => name.includes("session_token"))).toEqual([]);
  expect(await count("session")).toBe(0);
}
beforeAll(async () => {
  await applyAuthTables(env.DB);
});
describe("failed authorization", () => {
  it("creates no session and sets no cookie when the player denies access", async () => {
    const jar: CookieJar = new Map();
    const response = await denySignIn(
      new AuthBuilder(authEnvironment, new SystemIdSource()).build(googleProviderDouble(PROFILE)),
      jar,
    );
    expect(response.status).toBe(302);
    await expectNoSession(response, jar);
  });
  it("creates no session when the code exchange fails", async () => {
    const jar: CookieJar = new Map();
    const failing = googleProviderDouble(PROFILE, {
      exchangeCode: () => Promise.reject(new Error("exchange failed")),
    });
    const response = await completeSignIn(
      new AuthBuilder(authEnvironment, new SystemIdSource()).build(failing),
      jar,
    );
    await expectNoSession(response, jar);
  });
  it("creates no user when the provider returns no profile", async () => {
    const jar: CookieJar = new Map();
    const response = await completeSignIn(
      new AuthBuilder(authEnvironment, new SystemIdSource()).build(googleProviderDouble(null)),
      jar,
    );
    await expectNoSession(response, jar);
    expect(await count("user")).toBe(0);
  });
});
describe("unavailable provider", () => {
  it("ends the sign-in within 10 seconds when the code exchange never answers", async () => {
    const jar: CookieJar = new Map();
    const hung = googleProviderDouble(PROFILE, { exchangeCode: () => NEVER });
    const started = Date.now();
    const response = await completeSignIn(
      new AuthBuilder(authEnvironment, new SystemIdSource()).build(hung),
      jar,
    );
    expect(Date.now() - started).toBeLessThanOrEqual(TEN_SECONDS);
    await expectNoSession(response, jar);
  });
  it("ends the sign-in within 10 seconds when the profile never answers", async () => {
    const jar: CookieJar = new Map();
    const hung = googleProviderDouble(PROFILE, { fetchProfile: () => NEVER });
    const started = Date.now();
    const response = await completeSignIn(
      new AuthBuilder(authEnvironment, new SystemIdSource()).build(hung),
      jar,
    );
    expect(Date.now() - started).toBeLessThanOrEqual(TEN_SECONDS);
    await expectNoSession(response, jar);
  });
});
