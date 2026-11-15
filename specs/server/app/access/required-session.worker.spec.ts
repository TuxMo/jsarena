import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import type { Guard } from "@src/server/app/access/policy";
import { RequiredSession } from "@src/server/app/access/required-session";
import { ApiError } from "@src/server/problems/api-error";
import { describe, expect, it } from "vitest";

const request = new Request("https://jsarena.test/api/me");
const signedIn: Guard = { principalOf: async () => AccountId.parse("ada") };
const anonymous: Guard = { principalOf: async () => undefined };
describe("RequiredSession", () => {
  it("names the signed-in player", async () => {
    const principal = await new RequiredSession(signedIn).principalFor(request, env);
    expect(principal.value()).toBe("ada");
  });
  it("refuses a request that reached a session route without a principal", async () => {
    const refusal = new RequiredSession(anonymous).principalFor(request, env);
    await expect(refusal).rejects.toBeInstanceOf(ApiError);
    await expect(refusal).rejects.toMatchObject({ status: 401, code: "auth.required" });
  });
});
