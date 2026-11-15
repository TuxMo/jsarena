import { exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";
import { prepareDatabase } from "./support";

const ORIGIN = "https://jsarena.test";
const WASM_PATH = "/empty.wasm";
const APP_DOCUMENT_MARKER = '<div id="root">';

beforeAll(prepareDatabase);

function fetchPath(path: string, init?: RequestInit) {
  return exports.default.fetch(new Request(`${ORIGIN}${path}`, init));
}

describe("worker entry api", () => {
  it("answers the health route with the database reachable", async () => {
    const response = await fetchPath("/api/health");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", database: 1 });
  });

  it("answers an unknown api route with a JSON 404", async () => {
    const response = await fetchPath("/api/missing");
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: "not-found" } });
  });

  it("sets the content security policy on api responses", async () => {
    const response = await fetchPath("/api/health");
    expect(response.headers.get("Content-Security-Policy")).toContain("default-src 'self'");
  });
});

describe("worker entry static assets", () => {
  it("serves the app document for a learn deep path", async () => {
    const response = await fetchPath("/learn/lesson/3");
    expect(response.status).toBe(200);
    expect(await response.text()).toContain(APP_DOCUMENT_MARKER);
  });

  it("serves the app document for a battle deep path", async () => {
    const response = await fetchPath("/battle/pit/9");
    expect(response.status).toBe(200);
    expect(await response.text()).toContain(APP_DOCUMENT_MARKER);
  });

  it("serves an existing file as is without the app fallback", async () => {
    const response = await fetchPath(WASM_PATH);
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).not.toContain("text/html");
  });

  it("serves a wasm file as application/wasm", async () => {
    const response = await fetchPath(WASM_PATH);
    expect(response.headers.get("Content-Type")).toBe("application/wasm");
  });

  it("sets the content security policy on static responses", async () => {
    const response = await fetchPath("/learn");
    expect(response.headers.get("Content-Security-Policy")).toContain("default-src 'self'");
    expect(response.headers.get("Cache-Control")).not.toBe("no-store");
  });
});

describe("worker entry domain routes", () => {
  it.each([
    "/api/me",
    "/api/me/published",
    "/api/sync/drafts",
    "/api/sync/progress",
    "/api/matches/m1",
  ])("answers %s without a session as 401 auth.required", async (path) => {
    const response = await fetchPath(path);
    expect([response.status, await response.json()]).toEqual([
      401,
      { error: { code: "auth.required" } },
    ]);
  });

  it("serves the gallery and the leaderboard without a session", async () => {
    const gallery = await fetchPath("/api/gallery");
    const leaderboard = await fetchPath("/api/leaderboard");
    expect([gallery.status, leaderboard.status]).toEqual([200, 200]);
  });

  it("refuses an owner route without the owner token as 401 owner.refused", async () => {
    const response = await fetchPath("/api/owner/reports");
    expect([response.status, await response.json()]).toEqual([
      401,
      { error: { code: "owner.refused" } },
    ]);
  });

  it("serves only the listed authentication routes under /api/auth", async () => {
    const response = await fetchPath("/api/auth/list-sessions");
    expect([response.status, await response.json()]).toEqual([
      404,
      { error: { code: "not-found" } },
    ]);
  });

  it("sets the security headers on authentication responses", async () => {
    const response = await fetchPath("/api/auth/get-session");
    expect(response.headers.get("Content-Security-Policy")).toContain("default-src 'self'");
  });

  it("refuses an oversized authentication body as 413 payload.too-large", async () => {
    const init = { method: "POST", body: "x".repeat(5_000), headers: { Origin: ORIGIN } };
    const response = await fetchPath("/api/auth/sign-in/social", init);
    expect([response.status, await response.json()]).toEqual([
      413,
      { error: { code: "payload.too-large" } },
    ]);
  });
});
