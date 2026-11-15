import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { OptionalSession } from "@src/server/app/access/optional-session";
import type { Guard } from "@src/server/app/access/policy";
import { describe, expect, it } from "vitest";

const request = new Request("https://jsarena.test/api/leaderboard");
const signedIn: Guard = { principalOf: async () => AccountId.parse("ada") };
const anonymous: Guard = { principalOf: async () => undefined };
describe("OptionalSession", () => {
  it("names the account of the session guard", async () => {
    const principal = await new OptionalSession(signedIn).principalFor(request, env);
    expect(principal?.value()).toBe("ada");
  });
  it("lets a request without a session through with no principal", async () => {
    expect(await new OptionalSession(anonymous).principalFor(request, env)).toBeUndefined();
  });
});
