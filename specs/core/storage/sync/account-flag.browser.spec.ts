import { IdentityRejected } from "@src/core/identity/identity-rejected";
import { LocalStore } from "@src/core/storage/local-store";
import { AccountFlag, AccountFlags } from "@src/core/storage/sync/account-flag";
import { describe, expect, it } from "vitest";

async function store(): Promise<LocalStore> {
  return LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
}
describe("AccountFlag as the signed-in hint", () => {
  it("is not set for an anonymous visitor", async () => {
    expect(await AccountFlag.signedInHint(await store()).isSet()).toBe(false);
  });
  it("is set after sign-in and remembered after a reload", async () => {
    const shared = await store();
    await AccountFlag.signedInHint(shared).set();
    expect(await AccountFlag.signedInHint(shared).isSet()).toBe(true);
  });
  it("is cleared on sign-out", async () => {
    const hint = AccountFlag.signedInHint(await store());
    await hint.set();
    await hint.clear();
    expect(await hint.isSet()).toBe(false);
  });
  it("stores a flag only and no token or identity", async () => {
    const shared = await store();
    await AccountFlag.signedInHint(shared).set();
    expect(await shared.read("sync:signed-in-hint")).toEqual({ schemaVersion: 1, signedIn: true });
  });
  it("continues in memory and reports not saved when storage is unavailable", async () => {
    const hint = AccountFlag.signedInHint(await LocalStore.open({ factory: undefined }));
    const saved = await hint.set();
    expect([saved, await hint.isSet()]).toEqual([false, true]);
  });
  it("treats a damaged stored hint as not set", async () => {
    const shared = await store();
    await shared.write("sync:signed-in-hint", { schemaVersion: 1, signedIn: "yes" });
    expect(await AccountFlag.signedInHint(shared).isSet()).toBe(false);
  });
  it("treats a hint from another schema version as not set", async () => {
    const shared = await store();
    await shared.write("sync:signed-in-hint", { schemaVersion: 0, signedIn: true });
    expect(await AccountFlag.signedInHint(shared).isSet()).toBe(false);
  });
});
describe("AccountFlags as the declined import choice", () => {
  it("has not been declined before the player decides", async () => {
    expect(await AccountFlags.importDeclined(await store()).isSet("account-1")).toBe(false);
  });
  it("remembers a declined import after a reload", async () => {
    const shared = await store();
    await AccountFlags.importDeclined(shared).set("account-1");
    expect(await AccountFlags.importDeclined(shared).isSet("account-1")).toBe(true);
  });
  it("keeps the decision per account", async () => {
    const decision = AccountFlags.importDeclined(await store());
    await decision.set("account-1");
    expect(await decision.isSet("account-2")).toBe(false);
  });
  it("reports a saved decision as saved", async () => {
    expect(await AccountFlags.importDeclined(await store()).set("account-1")).toBe(true);
  });
  it("continues in memory and reports not saved when storage is unavailable", async () => {
    const decision = AccountFlags.importDeclined(await LocalStore.open({ factory: undefined }));
    const saved = await decision.set("account-1");
    expect([saved, await decision.isSet("account-1")]).toEqual([false, true]);
  });
  it("treats a damaged stored decision as not declined", async () => {
    const shared = await store();
    await shared.write("sync:import-declined:account-1", { schemaVersion: 1, declined: "yes" });
    expect(await AccountFlags.importDeclined(shared).isSet("account-1")).toBe(false);
  });
  it("rejects an account identifier the server would not accept", async () => {
    const decision = AccountFlags.importDeclined(await store());
    await expect(decision.set("not valid!")).rejects.toThrow(IdentityRejected);
  });
});
describe("AccountFlags as the accepted import choice", () => {
  it("remembers an accepted import after a reload", async () => {
    const shared = await store();
    await AccountFlags.importAccepted(shared).set("account-1");
    expect(await AccountFlags.importAccepted(shared).isSet("account-1")).toBe(true);
  });
  it("treats a damaged stored choice as not accepted", async () => {
    const shared = await store();
    await shared.write("sync:import-accepted:account-1", { schemaVersion: 1, accepted: "yes" });
    expect(await AccountFlags.importAccepted(shared).isSet("account-1")).toBe(false);
  });
});
