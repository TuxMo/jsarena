import { env } from "cloudflare:workers";
import { BodyLimit } from "@src/core/limits/body-limit";
import type { AppBindings } from "@src/server/app/endpoints";
import { EnvironmentAuth } from "@src/server/auth/environment-auth";
import { AuthMount } from "@src/server/entry/auth-mount";
import { PayloadTooLargeError } from "@src/server/security/body-ceiling";
import { Hono } from "hono";
import { beforeAll, describe, expect, it } from "vitest";
import { applyAuthTables } from "../auth/auth-tables";
import { type CookieJar, completeSignIn } from "../auth/sign-in-flow";
import { count } from "../auth/spec-environment";
import { ORIGIN, signIn } from "./support";

const app = new Hono<AppBindings>();
app.onError((error) => {
  throw error;
});
new AuthMount(EnvironmentAuth.standard()).mountOn(app);
const mounted = (path: string, init: RequestInit = {}) =>
  app.fetch(new Request(`${ORIGIN}${path}`, init), env);

const post = (path: string, body: string) =>
  mounted(path, {
    method: "POST",
    body,
    headers: { Origin: ORIGIN, "Content-Type": "application/json" },
  });

beforeAll(async () => {
  await applyAuthTables(env.DB);
});

describe("AuthMount", () => {
  it("covers everything under the auth prefix", async () => {
    const response = await mounted("/api/auth/deep/unserved/path");
    expect(await response.json()).toEqual({ error: { code: "not-found" } });
  });

  it("starts a sign-in that sends the player to Google with no network call", async () => {
    const response = await post("/api/auth/sign-in/social", '{"provider":"google"}');
    const { url } = (await response.json()) as { url: string };
    expect([response.status, new URL(url).searchParams.get("scope")]).toEqual([200, "openid"]);
  });

  it("answers get-session with the user id and expiry only", async () => {
    const player = await signIn("subject-mount");
    const response = await mounted("/api/auth/get-session", { headers: { cookie: player.cookie } });
    const body = (await response.json()) as { user: object; session: object };
    expect([Object.keys(body.user), Object.keys(body.session)]).toEqual([["id"], ["expiresAt"]]);
  });

  it("answers an unserved auth path with the JSON 404", async () => {
    const response = await mounted("/api/auth/list-sessions");
    expect([response.status, await response.json()]).toEqual([
      404,
      { error: { code: "not-found" } },
    ]);
  });

  it("refuses an authentication body over four kibibytes before it reaches Better Auth", async () => {
    const padding = "x".repeat(BodyLimit.SMALL.size().bytes());
    const refused = post("/api/auth/sign-in/social", JSON.stringify({ padding }));
    await expect(refused).rejects.toBeInstanceOf(PayloadTooLargeError);
  });

  it("refuses a body that declares more than four kibibytes without reading it", async () => {
    const declared = { "Content-Length": String(BodyLimit.SMALL.size().bytes() + 1) };
    const refused = mounted("/api/auth/sign-out", { method: "POST", headers: declared });
    await expect(refused).rejects.toBeInstanceOf(PayloadTooLargeError);
  });

  it("creates no session when Google cannot be reached during the code exchange", async () => {
    const jar: CookieJar = new Map();
    const sessions = await count("session");
    await completeSignIn({ handler: async (request) => app.fetch(request, env) }, jar);
    expect(await count("session")).toBe(sessions);
    expect([...jar.keys()].filter((name) => name.includes("session_token"))).toEqual([]);
  });
});
