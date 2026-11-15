import { Access } from "@src/server/app/access/access";
import { type AppBindings, Endpoints } from "@src/server/app/endpoints";
import { RouteRegistry } from "@src/server/app/route-registry";
import { OwnerTokenGuard } from "@src/server/security/owner-token";
import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { ExpectedRoutes } from "./expected-routes";

const mountedKeys = (): string[] => {
  const guard = new OwnerTokenGuard();
  const app = new Hono<AppBindings>();
  new Endpoints(RouteRegistry.standard(new Access(guard, guard)).routes()).mountOn(app);
  return app.routes.map((route) => `${route.method} ${route.path}`);
};

describe("ExpectedRoutes", () => {
  it("lists exactly the method and path pairs the application mounts", () => {
    expect([...ExpectedRoutes.standard().keys()].sort()).toEqual(mountedKeys().sort());
  });

  it("mounts no method and path pair twice", () => {
    const keys = mountedKeys();
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("names every access class the table uses", () => {
    const classes = ExpectedRoutes.standard()
      .all()
      .map((route) => route.access);
    expect([...new Set(classes)].sort()).toEqual(["open", "optional", "owner", "required"]);
  });

  it("replaces path parameters with an over-long identifier", () => {
    const route = ExpectedRoutes.standard().withAccess("optional")[0];
    expect(route?.concretePath()).toBe(`/api/published/${"x".repeat(65)}`);
  });
});
