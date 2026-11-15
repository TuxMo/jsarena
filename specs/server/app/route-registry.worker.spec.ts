import { ExpectedRoutes } from "@specs/helpers/platform/expected-routes";
import { beforeAll, describe, expect, it } from "vitest";
import { prepareDatabase, send } from "../entry/support";

const routes = ExpectedRoutes.standard();

beforeAll(prepareDatabase);

describe("RouteRegistry", () => {
  it.each(routes.withAccess("open").map((route) => [route.key(), route] as const))(
    "serves %s to an anonymous visitor",
    async (_key, route) => {
      const reply = await send({ method: route.method, path: route.concretePath() });
      expect(reply.status).toBe(200);
    },
  );

  it.each(routes.withAccess("optional").map((route) => [route.key(), route] as const))(
    "serves %s without demanding a session",
    async (_key, route) => {
      const reply = await send({ method: route.method, path: route.concretePath(), body: {} });
      expect(reply.status).not.toBe(401);
      expect(reply.status).not.toBe(404);
    },
  );

  it.each(routes.withAccess("required").map((route) => [route.key(), route] as const))(
    "answers %s without a session as 401 auth.required",
    async (_key, route) => {
      const reply = await send({ method: route.method, path: route.concretePath(), body: {} });
      expect([reply.status, reply.body]).toEqual([401, { error: { code: "auth.required" } }]);
    },
  );

  it.each(routes.withAccess("owner").map((route) => [route.key(), route] as const))(
    "answers %s without the owner token as 401 owner.refused",
    async (_key, route) => {
      const reply = await send({ method: route.method, path: route.concretePath(), body: {} });
      expect([reply.status, reply.body]).toEqual([401, { error: { code: "owner.refused" } }]);
    },
  );

  it("does not serve a method that no route declares", async () => {
    const reply = await send({ method: "PATCH", path: "/api/me", body: {} });
    expect([reply.status, reply.body]).toEqual([404, { error: { code: "not-found" } }]);
  });
});

describe("RouteRegistry access classes by hand-written path", () => {
  it("serves the health probe without a session", async () => {
    const reply = await send({ path: "/api/health" });
    expect(reply.status).toBe(200);
  });

  it("requires a session for the account read", async () => {
    const reply = await send({ path: "/api/me" });
    expect([reply.status, reply.body]).toEqual([401, { error: { code: "auth.required" } }]);
  });

  it("lets an anonymous visitor read one published item without a 401", async () => {
    const reply = await send({ path: "/api/published/unknown-item" });
    expect(reply.status).not.toBe(401);
  });

  it("requires the owner token for the report list", async () => {
    const reply = await send({ path: "/api/owner/reports" });
    expect([reply.status, reply.body]).toEqual([401, { error: { code: "owner.refused" } }]);
  });
});
