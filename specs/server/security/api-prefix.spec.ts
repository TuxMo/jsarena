import { ApiPrefix } from "@src/server/security/api-prefix";
import { describe, expect, it } from "vitest";

describe("ApiPrefix", () => {
  it("covers a url whose path starts with the prefix", () => {
    expect(ApiPrefix.API.covers("https://jsarena.test/api/me?x=1")).toBe(true);
  });
  it("does not cover another path", () => {
    expect(ApiPrefix.API.covers("https://jsarena.test/learn")).toBe(false);
  });
  it("names the wildcard pattern for the prefix", () => {
    expect(ApiPrefix.API.pattern()).toBe("/api/*");
  });
});
