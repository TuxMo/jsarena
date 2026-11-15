import { ClaimedHandle } from "@src/app/account/handle/handle-standing";
import { Notice } from "@src/app/account/session/notice";
import { SessionStore } from "@src/app/account/session/store";
import { AccountView } from "@src/app/account/session/view";
import { AccountId } from "@src/core/identity/account-id";
import { LocalStore } from "@src/core/storage/local-store";
import { AccountFlag } from "@src/core/storage/sync/account-flag";
import { describe, expect, it } from "vitest";

async function storeOver() {
  const local = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const hint = AccountFlag.signedInHint(local);
  return { store: new SessionStore(new AccountView(), hint), hint };
}

describe("SessionStore", () => {
  it("remembers a signed-in account and forgets it on leaving", async () => {
    const { store, hint } = await storeOver();
    await store.enter(AccountId.parse("u1"), Notice.none());
    const remembered = await store.remembers();
    await store.leave(Notice.of("bye"));
    expect([remembered, await hint.isSet(), store.snapshot().notice.text()]).toEqual([
      true,
      false,
      "bye",
    ]);
  });

  it("keeps the handle it learns while signed in", async () => {
    const { store } = await storeOver();
    await store.enter(AccountId.parse("u1"), Notice.none());
    store.learnHandle("ada");
    expect(store.snapshot().state.standing()).toStrictEqual(new ClaimedHandle("ada"));
  });

  it("refuses a session request while anonymous", async () => {
    const { store } = await storeOver();
    expect(() => store.require()).toThrow();
  });
});
