import { ImportOffer } from "@src/app/sync/import/import-offer";
import { IdentityRejected } from "@src/core/identity/identity-rejected";
import { LocalStore } from "@src/core/storage/local-store";
import { describe, expect, it } from "vitest";

const KEYS = ["battle:one"];

async function store(): Promise<LocalStore> {
  return LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
}

describe("ImportOffer", () => {
  it("is pending for an account that has local records and has not chosen", async () => {
    expect(await ImportOffer.over(await store()).isPending("acct-1", KEYS)).toBe(true);
  });

  it("is not pending when there is nothing local to import", async () => {
    expect(await ImportOffer.over(await store()).isPending("acct-1", [])).toBe(false);
  });

  it("stays settled after the player imports, even after a reload", async () => {
    const shared = await store();
    await ImportOffer.over(shared).accept("acct-1");
    expect(await ImportOffer.over(shared).isPending("acct-1", KEYS)).toBe(false);
  });

  it("never repeats after the player declines, even after a reload", async () => {
    const shared = await store();
    await ImportOffer.over(shared).decline("acct-1");
    expect(await ImportOffer.over(shared).isPending("acct-1", KEYS)).toBe(false);
  });

  it("settles each account on its own", async () => {
    const offer = ImportOffer.over(await store());
    await offer.decline("acct-1");
    expect(await offer.isPending("acct-2", KEYS)).toBe(true);
  });

  it("has settled once the player has accepted or declined", async () => {
    const offer = ImportOffer.over(await store());
    await offer.accept("acct-1");
    await offer.decline("acct-2");
    expect([await offer.isSettled("acct-1"), await offer.isSettled("acct-2")]).toEqual([
      true,
      true,
    ]);
    expect(await offer.isSettled("acct-3")).toBe(false);
  });

  it("refuses an account identifier that is not valid", async () => {
    await expect(ImportOffer.over(await store()).accept("not valid!")).rejects.toThrow(
      IdentityRejected,
    );
  });

  it("ignores damaged stored choices", async () => {
    const shared = await store();
    await shared.write("sync:import-accepted:acct-1", { schemaVersion: 1, accepted: "yes" });
    expect(await ImportOffer.over(shared).isPending("acct-1", KEYS)).toBe(true);
  });
});
