import { env } from "cloudflare:workers";
import { AuthBuilder } from "@src/server/auth/builder";
import { SystemIdSource } from "@src/server/platform/id-source";
import fc from "fast-check";
import { beforeAll, describe, expect, it } from "vitest";
import { applyAuthTables } from "./auth-tables";
import { googleProviderDouble } from "./google-provider-double";
import { absorbCookies, type CookieJar, completeSignIn, send, startSignIn } from "./sign-in-flow";

const SECONDS_PER_DAY = 86_400;
const SESSION_DAYS = 30;
const SESSION_COOKIE = "better-auth.session_token";
const SECURE_SESSION_COOKIE = `__Secure-${SESSION_COOKIE}`;
const EXTRA_PROFILE = {
  email: "ada@example.com",
  name: "Ada Lovelace",
  picture: "https://photos.example.com/ada.png",
};
const authEnvironment = {
  DB: env.DB,
  BETTER_AUTH_SECRET: "spec-secret-spec-secret-spec-secret-1234",
  BETTER_AUTH_URL: "https://jsarena.test",
  GOOGLE_CLIENT_ID: "spec-client-id",
  GOOGLE_CLIENT_SECRET: "spec-client-secret",
};

function authFor(subject: string | null) {
  const profile = subject === null ? null : { subject, ...EXTRA_PROFILE };
  return new AuthBuilder(authEnvironment, new SystemIdSource()).build(
    googleProviderDouble(profile),
  );
}

async function allRows(): Promise<string> {
  const tables = ["user", "account", "session", "verification"];
  const dumps = tables.map((table) => env.DB.prepare(`SELECT * FROM "${table}"`).all());
  return JSON.stringify(await Promise.all(dumps));
}

async function sessionRow(): Promise<Record<string, unknown>> {
  const row = await env.DB.prepare(`SELECT * FROM "session" ORDER BY createdAt DESC`).first();
  return row as Record<string, unknown>;
}

function sessionCookieOf(response: Response): string {
  const cookies = response.headers.getSetCookie();
  return cookies.find((cookie) => cookie.includes(SESSION_COOKIE)) ?? "";
}

beforeAll(async () => {
  await applyAuthTables(env.DB);
});

describe("AuthBuilder with a subject-only Google identity", () => {
  it("requests only the openid scope", async () => {
    const authorization = await startSignIn(authFor("subject-scope"), new Map());
    expect(authorization.searchParams.get("scope")).toBe("openid");
  });

  it("sets a 30-day HttpOnly Secure SameSite=Lax session cookie", async () => {
    const response = await completeSignIn(authFor("subject-cookie"), new Map());
    const cookie = sessionCookieOf(response);
    expect(cookie).toContain(SECURE_SESSION_COOKIE);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toContain(`Max-Age=${SESSION_DAYS * SECONDS_PER_DAY}`);
  });

  it("creates a session that get-session validates", async () => {
    const jar: CookieJar = new Map();
    const auth = authFor("subject-session");
    await completeSignIn(auth, jar);
    const response = await send(auth, "/api/auth/get-session", { method: "GET", jar });
    const body = (await response.json()) as { readonly user: { readonly id: string } };
    expect(body.user.id).toMatch(/\S/);
  });

  it("stores the subject as the only external identity value", async () => {
    await completeSignIn(authFor("subject-minimal"), new Map());
    const rows = await allRows();
    expect(rows).toContain("subject-minimal");
    const leaked = Object.values(EXTRA_PROFILE).filter((value) => rows.includes(value));
    expect(leaked).toEqual([]);
  });

  it("stores no provider token on the account", async () => {
    await completeSignIn(authFor("subject-tokens"), new Map());
    const account = await env.DB.prepare(`SELECT * FROM "account" WHERE accountId = ?`)
      .bind("subject-tokens")
      .first();
    expect(account).toMatchObject({
      providerId: "google",
      accessToken: null,
      refreshToken: null,
      idToken: null,
      scope: null,
    });
  });

  it("stores no IP address or user agent on the session", async () => {
    await completeSignIn(authFor("subject-network"), new Map());
    expect(await sessionRow()).toMatchObject({ ipAddress: null, userAgent: null });
  });

  it("fills placeholder name and email from the user id", async () => {
    await completeSignIn(authFor("subject-placeholder"), new Map());
    const user = await env.DB.prepare(
      `SELECT u.id, u.name, u.email FROM "user" u JOIN "account" a ON a.userId = u.id WHERE a.accountId = ?`,
    )
      .bind("subject-placeholder")
      .first<{ id: string; name: string; email: string }>();
    expect(user).toMatchObject({ name: "player", email: `${user?.id}@players.invalid` });
  });

  it("keeps one user for one subject and separates different subjects", async () => {
    await completeSignIn(authFor("subject-repeat"), new Map());
    await completeSignIn(authFor("subject-repeat"), new Map());
    await completeSignIn(authFor("subject-other"), new Map());
    const count = await env.DB.prepare(
      `SELECT COUNT(DISTINCT userId) AS users FROM "account" WHERE accountId IN (?, ?)`,
    )
      .bind("subject-repeat", "subject-other")
      .first<number>("users");
    expect(count).toBe(2);
  });

  it("rejects an expired session", async () => {
    const jar: CookieJar = new Map();
    const auth = authFor("subject-expiry");
    await completeSignIn(auth, jar);
    await env.DB.prepare(`UPDATE "session" SET expiresAt = ?`)
      .bind(Date.now() - 1000)
      .run();
    const response = await send(auth, "/api/auth/get-session", { method: "GET", jar });
    expect(await response.json()).toBeNull();
  });

  it("clears the session at sign-out", async () => {
    const jar: CookieJar = new Map();
    const auth = authFor("subject-sign-out");
    await completeSignIn(auth, jar);
    const signOut = await send(auth, "/api/auth/sign-out", {
      method: "POST",
      headers: { "content-type": "application/json" },
      jar,
      body: "{}",
    });
    absorbCookies(jar, signOut);
    const response = await send(auth, "/api/auth/get-session", { method: "GET", jar });
    expect(await response.json()).toBeNull();
  });

  it("creates no session when the provider returns no profile", async () => {
    const jar: CookieJar = new Map();
    const response = await completeSignIn(authFor(null), jar);
    expect(sessionCookieOf(response)).toBe("");
  });
});

type ProviderPayload = {
  email: string;
  name: string;
  picture: string;
  accessToken: string;
  refreshToken: string;
  idToken: string;
  scopes: string[];
};
describe("AuthBuilder identity minimization properties", () => {
  const distinctive = (label: string) =>
    fc.stringMatching(/^[a-z0-9]{8,16}$/).map((text) => `${label}-${text}`);
  const payload = fc.record({
    email: distinctive("mail"),
    name: distinctive("name"),
    picture: distinctive("photo"),
    accessToken: distinctive("access"),
    refreshToken: distinctive("refresh"),
    idToken: distinctive("idtoken"),
    scopes: fc.array(distinctive("scope"), { maxLength: 3 }),
  });
  let runs = 0;
  async function signInWith(given: ProviderPayload) {
    runs += 1;
    const subject = `subject-property-${runs}`;
    const { email, name, picture } = given;
    const provider = googleProviderDouble(
      { subject, email, name, picture },
      { exchangeCode: async () => ({ ...given }) },
    );
    const auth = new AuthBuilder(authEnvironment, new SystemIdSource()).build(provider);
    await completeSignIn(auth, new Map());
    return subject;
  }
  async function rowsOf(subject: string): Promise<string> {
    const user = await env.DB.prepare(
      `SELECT u.* FROM "user" u JOIN "account" a ON a.userId = u.id WHERE a.accountId = ?`,
    )
      .bind(subject)
      .all();
    const account = await env.DB.prepare(`SELECT * FROM "account" WHERE accountId = ?`)
      .bind(subject)
      .all();
    const session = await env.DB.prepare(
      `SELECT s.* FROM "session" s JOIN "account" a ON a.userId = s.userId WHERE a.accountId = ?`,
    )
      .bind(subject)
      .all();
    return JSON.stringify([user.results, account.results, session.results]);
  }
  it("persists none of the profile or token values the provider returned", async () => {
    await fc.assert(
      fc.asyncProperty(payload, async (given) => {
        const rows = await rowsOf(await signInWith(given));
        const sent = [
          given.email,
          given.name,
          given.picture,
          given.accessToken,
          given.refreshToken,
        ];
        expect(sent.filter((value) => rows.includes(value))).toEqual([]);
        expect([given.idToken, ...given.scopes].filter((value) => rows.includes(value))).toEqual(
          [],
        );
      }),
      { numRuns: 100 },
    );
  });
  it("keeps the subject as the only external identity and fills the same placeholders", async () => {
    await fc.assert(
      fc.asyncProperty(payload, async (given) => {
        const subject = await signInWith(given);
        const user = await env.DB.prepare(
          `SELECT u.id, u.name, u.email, u.image FROM "user" u JOIN "account" a ON a.userId = u.id WHERE a.accountId = ?`,
        )
          .bind(subject)
          .first<{ id: string; name: string; email: string; image: string | null }>();
        expect(user).toMatchObject({ name: "player", image: null });
        expect(user?.email).toBe(`${user?.id}@players.invalid`);
        expect(await rowsOf(subject)).toContain(subject);
      }),
      { numRuns: 100 },
    );
  });
});
