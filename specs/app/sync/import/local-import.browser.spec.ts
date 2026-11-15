import { ImportOffer } from "@src/app/sync/import/import-offer";
import { LocalImport } from "@src/app/sync/import/local-import";
import { LocalStore } from "@src/core/storage/local-store";
import { describe, expect, it } from "vitest";

async function fixture(held: readonly string[]) {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const tracked: (readonly string[])[] = [];
  const runner = {
    keys: async () => held,
    trackAll: async (keys: readonly string[]) => void tracked.push(keys),
  };
  return { tracked, local: new LocalImport(ImportOffer.over(store), runner) };
}
describe("LocalImport", () => {
  it("is pending while local data waits for a choice", async () => {
    expect(await (await fixture(["battle:one"])).local.isPending("acct-1")).toBe(true);
  });
  it("is not pending when nothing is held locally", async () => {
    expect(await (await fixture([])).local.isPending("acct-1")).toBe(false);
  });
  it("tracks everything held locally once accepted", async () => {
    const { tracked, local } = await fixture(["battle:one"]);
    await local.accept("acct-1");
    expect([tracked, await local.isPending("acct-1")]).toEqual([[["battle:one"]], false]);
  });
  it("settles without tracking when declined", async () => {
    const { tracked, local } = await fixture(["battle:one"]);
    await local.decline("acct-1");
    expect([tracked, await local.isPending("acct-1")]).toEqual([[], false]);
  });
});
