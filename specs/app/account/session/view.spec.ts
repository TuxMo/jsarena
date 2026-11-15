import { ClaimedHandle } from "@src/app/account/handle/handle-standing";
import { Notice } from "@src/app/account/session/notice";
import { Anonymous, SignedIn } from "@src/app/account/session/state";
import { AccountView } from "@src/app/account/session/view";
import { AccountId } from "@src/core/identity/account-id";
import { describe, expect, it, vi } from "vitest";

describe("AccountView", () => {
  it("starts anonymous with no notice", () => {
    const view = new AccountView();
    const { state, notice } = view.snapshot();
    expect([state.isSignedIn(), state, notice.text()]).toEqual([false, new Anonymous(), ""]);
  });

  it("merges an update and tells subscribers", () => {
    const view = new AccountView();
    const listener = vi.fn();
    view.subscribe(listener);
    view.replace(new SignedIn(AccountId.parse("u1"), new ClaimedHandle("ada")), Notice.none());
    const { state } = view.snapshot();
    expect([state.isSignedIn(), state.standing(), listener.mock.calls.length]).toStrictEqual([
      true,
      new ClaimedHandle("ada"),
      1,
    ]);
  });

  it("returns a new snapshot after a change and the same one until then", () => {
    const view = new AccountView();
    const before = view.snapshot();
    const unchanged = view.snapshot();
    view.say(Notice.of("hello"));
    expect([unchanged === before, view.snapshot() === before]).toEqual([true, false]);
  });

  it("stops telling a subscriber that unsubscribed", () => {
    const view = new AccountView();
    const listener = vi.fn();
    view.subscribe(listener)();
    view.say(Notice.of("hello"));
    expect(listener).not.toHaveBeenCalled();
  });
});
