import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { OwnerOnly } from "@src/server/app/access/owner-only";
import type { Guard } from "@src/server/app/access/policy";
import { describe, expect, it } from "vitest";

const request = new Request("https://jsarena.test/api/owner/reports");
const owner = AccountId.parse("owner");
const accepted: Guard = { principalOf: async () => owner };
const denied: Guard = { principalOf: async () => undefined };
describe("OwnerOnly", () => {
  it("names the principal of the owner guard", async () => {
    expect(await new OwnerOnly(accepted).principalFor(request, env)).toBe(owner);
  });
  it("refuses a request the owner guard denies", async () => {
    await expect(new OwnerOnly(denied).principalFor(request, env)).rejects.toMatchObject({
      status: 401,
      code: "owner.refused",
    });
  });
});
