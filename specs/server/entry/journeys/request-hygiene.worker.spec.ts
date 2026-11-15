import { env } from "cloudflare:test";
import { ExpectedRoutes } from "@specs/helpers/platform/expected-routes";
import { beforeAll, describe, expect, it } from "vitest";
import {
  clearAll,
  count,
  environmentWithout,
  failingDatabase,
  type Player,
  playerWithHandle,
  prepareDatabase,
  publishBody,
  send,
  sendTo,
} from "../support";

const routes = ExpectedRoutes.standard();

const cases = (members: ReturnType<ExpectedRoutes["all"]>) =>
  members.map((route) => [route.key(), route] as const);

const GENERIC_FAILURE = { error: { code: "internal" } };

beforeAll(prepareDatabase);

describe("unauthenticated access", () => {
  it.each(cases(routes.withAccess("required")))(
    "refuses %s without a session as 401 auth.required",
    async (_key, route) => {
      const reply = await send({ method: route.method, path: route.concretePath(), body: {} });
      expect([reply.status, reply.body]).toEqual([401, { error: { code: "auth.required" } }]);
    },
  );

  it.each(cases(routes.withAccess("owner")))(
    "refuses %s without the owner token as 401 owner.refused",
    async (_key, route) => {
      const reply = await send({ method: route.method, path: route.concretePath(), body: {} });
      expect([reply.status, reply.body]).toEqual([401, { error: { code: "owner.refused" } }]);
    },
  );
});

describe("state-changing requests", () => {
  it.each(cases(routes.changing()))(
    "refuses %s from another origin as 403 origin.refused",
    async (_key, route) => {
      const headers = { Origin: "https://evil.test" };
      const path = route.concretePath();
      const reply = await send({ method: route.method, path, body: {}, headers });
      expect([reply.status, reply.body]).toEqual([403, { error: { code: "origin.refused" } }]);
    },
  );

  it.each(cases(routes.changing()))(
    "refuses %s over its byte ceiling as 413 payload.too-large",
    async (_key, route) => {
      const body = { padding: "x".repeat(route.ceilingBytes) };
      const reply = await send({ method: route.method, path: route.concretePath(), body });
      expect([reply.status, reply.body]).toEqual([413, { error: { code: "payload.too-large" } }]);
    },
  );
});

describe("read requests", () => {
  it.each(cases(routes.reading()))(
    "refuses %s declaring a length over its byte ceiling as 413 payload.too-large",
    async (_key, route) => {
      const headers = { "Content-Length": String(route.ceilingBytes + 1) };
      const reply = await send({ method: route.method, path: route.concretePath(), headers });
      expect([reply.status, reply.body]).toEqual([413, { error: { code: "payload.too-large" } }]);
    },
  );
});

describe("invalid shape", () => {
  let ada: Player;

  beforeAll(async () => {
    await clearAll();
    ada = await playerWithHandle("hygiene-ada", "ada");
  });

  it("rejects an unknown key on a publish request and stores nothing", async () => {
    const body = { ...publishBody("return 1;"), extra: true };
    const reply = await send({ method: "POST", path: "/api/published", player: ada, body });
    expect([reply.status, reply.body]).toEqual([400, { error: { code: "shape.invalid" } }]);
    expect(await count("published_item")).toBe(0);
  });

  it("rejects an unknown query key on the leaderboard", async () => {
    const reply = await send({ path: "/api/leaderboard?unknown=1" });
    expect(reply.status).toBe(400);
  });
});

describe("D1 failure", () => {
  it("answers a gallery read with a generic failure that leaks no table or SQL", async () => {
    const reply = await sendTo(
      { ...env, DB: failingDatabase("published_item") },
      { path: "/api/gallery" },
    );
    expect(reply.status).toBe(500);
    expect(JSON.stringify(reply.body)).not.toMatch(/published_item|SELECT|stack|no such table/i);
  });

  it("answers a publish with a generic failure and stores nothing", async () => {
    await clearAll();
    const ada = await playerWithHandle("hygiene-d1", "ada");
    const broken = { ...env, DB: failingDatabase("published_revision") };
    const body = publishBody("return 'd1';");
    const reply = await sendTo(broken, {
      method: "POST",
      path: "/api/published",
      player: ada,
      body,
    });
    expect(reply.status).toBe(500);
    expect(JSON.stringify(reply.body)).not.toMatch(/published_revision|INSERT|stack/i);
    expect(await count("published_revision")).toBe(0);
  });

  it("fails closed with a generic 500 when authentication is not configured", async () => {
    const reply = await sendTo(environmentWithout("BETTER_AUTH_SECRET"), { path: "/api/me" });
    expect([reply.status, reply.body]).toEqual([500, GENERIC_FAILURE]);
  });
});
