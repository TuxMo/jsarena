import { env } from "cloudflare:workers";
import type { Environment } from "@src/server/entry/environment";
import { BearerToken, OwnerTokenGuard } from "@src/server/security/owner-token";
import { describe, expect, it } from "vitest";

const SECRET = "owner-secret-value";

const hasOwnerToken = (request: Request, expected: string | undefined) =>
  BearerToken.from(request).matches(expected);
function requestWith(authorization?: string) {
  const headers = authorization === undefined ? {} : { Authorization: authorization };
  return new Request("https://jsarena.test/api/owner/reports", { headers });
}

describe("BearerToken.matches", () => {
  it("accepts the exact bearer token", async () => {
    expect(await hasOwnerToken(requestWith(`Bearer ${SECRET}`), SECRET)).toBe(true);
  });

  it("refuses a request with no Authorization header", async () => {
    expect(await hasOwnerToken(requestWith(), SECRET)).toBe(false);
  });

  it("refuses a wrong token of the same length", async () => {
    const wrong = "x".repeat(SECRET.length);
    expect(await hasOwnerToken(requestWith(`Bearer ${wrong}`), SECRET)).toBe(false);
  });

  it("refuses a wrong token of a different length", async () => {
    expect(await hasOwnerToken(requestWith("Bearer short"), SECRET)).toBe(false);
  });

  it("refuses a token that only shares a prefix", async () => {
    expect(await hasOwnerToken(requestWith(`Bearer ${SECRET}x`), SECRET)).toBe(false);
  });

  it("refuses another authorization scheme", async () => {
    expect(await hasOwnerToken(requestWith(`Basic ${SECRET}`), SECRET)).toBe(false);
  });

  it("refuses everything when no owner token is configured", async () => {
    expect(await hasOwnerToken(requestWith("Bearer "), "")).toBe(false);
    expect(await hasOwnerToken(requestWith("Bearer anything"), undefined)).toBe(false);
  });
});
describe("OwnerTokenGuard", () => {
  const environment = { ...env, OWNER_TOKEN: SECRET };
  const principalFor = (token: string, bindings: Environment = environment) =>
    new OwnerTokenGuard().principalOf(requestWith(`Bearer ${token}`), bindings);
  it("admits the owner token as the owner principal", async () => {
    expect((await principalFor(SECRET))?.value()).toBe("owner");
  });
  it("refuses a wrong owner token", async () => {
    expect(await principalFor("wrong")).toBeUndefined();
  });
  it("refuses every token when no owner token is configured", async () => {
    expect(await principalFor(SECRET, env)).toBeUndefined();
  });
});
