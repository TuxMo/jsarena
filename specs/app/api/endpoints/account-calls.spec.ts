import type { Endpoint } from "@src/app/api/endpoint";
import { AccountApi } from "@src/app/api/endpoints/account";
import { AccountCalls } from "@src/app/api/endpoints/account-calls";
import { AuthApi } from "@src/app/api/endpoints/auth";
import { describe, expect, it, vi } from "vitest";

function calls() {
  const call = vi.fn((endpoint: Endpoint<unknown>) => Promise.resolve(endpoint.terms));
  return { call, accountCalls: new AccountCalls({ call } as never) };
}
describe("AccountCalls", () => {
  it("asks for the current session and the profile through the account endpoints", async () => {
    const { accountCalls } = calls();
    expect([await accountCalls.current(), await accountCalls.profile()]).toEqual([
      AuthApi.API.current().terms,
      AccountApi.API.profile().terms,
    ]);
  });
  it("sends a handle change, a sign-out and an account removal", async () => {
    const { accountCalls } = calls();
    const sent = [
      await accountCalls.changeHandle("ada"),
      await accountCalls.end(),
      await accountCalls.remove(),
    ];
    expect(sent).toEqual([
      AccountApi.API.changeHandle("ada").terms,
      AuthApi.API.end().terms,
      AccountApi.API.remove().terms,
    ]);
  });
  it("starts sign-in with the pages to return to", async () => {
    const { accountCalls } = calls();
    const pageReturn = { callbackURL: "/done", errorCallbackURL: "/failed" };
    expect(await accountCalls.startSignIn(pageReturn)).toEqual(
      AuthApi.API.startSignIn(pageReturn).terms,
    );
  });
});
