import { env } from "cloudflare:test";
import { Platform } from "@src/server/platform/platform";
import { describe, expect, it } from "vitest";

describe("Platform.over", () => {
  it("keeps the environment it was built from", () => {
    expect(Platform.over(env).environment()).toBe(env);
  });
  it("opens the database over the environment binding", () => {
    expect(Platform.over(env).database().$client).toBe(env.DB);
  });
  it("supplies the system clock, identifiers, and seeds", () => {
    const platform = Platform.over(env);
    expect([
      typeof platform.clock().now(),
      typeof platform.ids().newId(),
      typeof platform.seeds().newSeed(),
    ]).toEqual(["number", "string", "number"]);
  });
});
