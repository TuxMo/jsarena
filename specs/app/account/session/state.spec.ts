import {
  ClaimedHandle,
  UnclaimedHandle,
  UnknownHandle,
} from "@src/app/account/handle/handle-standing";
import { type AccountState, Anonymous, SignedIn } from "@src/app/account/session/state";
import { FailedRequest } from "@src/app/api/failed-request";
import { AccountId } from "@src/core/identity/account-id";
import { describe, expect, it } from "vitest";

describe("Anonymous", () => {
  it("is not signed in and has no account or handle", () => {
    const state = new Anonymous();
    expect([state.isSignedIn(), state.idText(), state.standing()]).toStrictEqual([
      false,
      undefined,
      new UnknownHandle(),
    ]);
  });

  it("refuses a request that needs a session", () => {
    expect(() => new Anonymous().require()).toThrow(FailedRequest);
  });

  it("ignores a handle it learns", () => {
    const state: AccountState = new Anonymous();
    expect(state.withHandle("ada")).toEqual(new Anonymous());
  });
});

describe("SignedIn", () => {
  it("is signed in with its account and handle", () => {
    const state = new SignedIn(AccountId.parse("u1"), new ClaimedHandle("ada"));
    expect([state.isSignedIn(), state.idText(), state.standing()]).toStrictEqual([
      true,
      "u1",
      new ClaimedHandle("ada"),
    ]);
  });

  it("allows a request that needs a session", () => {
    expect(() => SignedIn.entering(AccountId.parse("u1")).require()).not.toThrow();
  });

  it("learns a handle for the same account", () => {
    const state = SignedIn.entering(AccountId.parse("u1")).withHandle(null);
    expect(state).toStrictEqual(new SignedIn(AccountId.parse("u1"), new UnclaimedHandle()));
  });
});
