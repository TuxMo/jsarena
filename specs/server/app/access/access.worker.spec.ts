import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { Access } from "@src/server/app/access/access";
import type { Guard } from "@src/server/app/access/policy";
import { describe, expect, it } from "vitest";

const request = new Request("https://jsarena.test/api/me");
const session: Guard = { principalOf: async () => AccountId.parse("ada") };
const owner: Guard = { principalOf: async () => AccountId.parse("owner") };
const access = new Access(session, owner);
describe("Access", () => {
  it("builds policies that consult the session guard", async () => {
    const principals = [
      await access.required().principalFor(request, env),
      await access.optional().principalFor(request, env),
    ];
    expect(principals.map((principal) => principal?.value())).toEqual(["ada", "ada"]);
  });
  it("builds the owner policy over the owner guard and the open policy over none", async () => {
    const principal = await access.owner().principalFor(request, env);
    expect([principal.value(), await access.open().principalFor(request, env)]).toEqual([
      "owner",
      undefined,
    ]);
  });
});
