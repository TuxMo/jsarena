import { ImportChoice } from "@src/app/sync/panel/import-choice";
import { OfferStart, type OfferSync } from "@src/app/sync/panel/offer-start";
import { OfferState } from "@src/app/sync/panel/offer-state";
import { OfferView } from "@src/app/sync/panel/offer-view";
import { describe, expect, it } from "vitest";

class ScriptedSync implements OfferSync {
  readonly calls: string[] = [];

  constructor(private readonly pending: boolean) {}

  async start(accountId: string): Promise<boolean> {
    this.calls.push(`start ${accountId}`);
    return this.pending;
  }

  stop(): void {
    this.calls.push("stop");
  }

  async acceptImport(): Promise<void> {
    this.calls.push("accept");
  }

  async declineImport(): Promise<void> {
    this.calls.push("decline");
  }
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("OfferState", () => {
  it("is pending only for the account it was offered to", () => {
    const offered = OfferState.offeredTo("acct-1");
    expect([offered.isPendingFor("acct-1"), offered.isPendingFor("acct-2")]).toEqual([true, false]);
  });

  it("is pending for nobody when nothing was offered", () => {
    expect([OfferState.NONE.isPendingFor(undefined), OfferState.NONE.isPendingFor("a")]).toEqual([
      false,
      false,
    ]);
  });
});

describe("OfferStart", () => {
  it("starts syncing and reports a pending offer for the account", async () => {
    const sync = new ScriptedSync(true);
    const seen: OfferState[] = [];
    new OfferStart(sync, "acct-1").begin((next) => seen.push(next));
    await settled();
    expect([sync.calls, seen]).toStrictEqual([["start acct-1"], [OfferState.offeredTo("acct-1")]]);
  });

  it("reports no offer when nothing is waiting for a choice", async () => {
    const seen: OfferState[] = [];
    new OfferStart(new ScriptedSync(false), "acct-1").begin((next) => seen.push(next));
    await settled();
    expect(seen).toStrictEqual([OfferState.NONE]);
  });

  it("reports no offer when syncing could not start", async () => {
    const sync = new ScriptedSync(true);
    sync.start = () => Promise.reject(new Error("chunk"));
    const seen: OfferState[] = [];
    new OfferStart(sync, "acct-1").begin((next) => seen.push(next));
    await settled();
    expect(seen).toStrictEqual([OfferState.NONE]);
  });
  it("stops syncing and ignores a late answer when cancelled", async () => {
    const sync = new ScriptedSync(true);
    const seen: OfferState[] = [];
    const cancel = new OfferStart(sync, "acct-1").begin((next) => seen.push(next));
    cancel();
    await settled();
    expect([sync.calls, seen]).toEqual([["start acct-1", "stop"], []]);
  });

  it("does nothing without an account", () => {
    const sync = new ScriptedSync(true);
    new OfferStart(sync, undefined).begin(() => undefined)();
    expect(sync.calls).toEqual([]);
  });
});

describe("ImportChoice", () => {
  it("accepts the import and then clears the offer", async () => {
    const sync = new ScriptedSync(true);
    const seen: OfferState[] = [];
    new ImportChoice(sync, new OfferView(true, (next) => seen.push(next))).accept();
    await settled();
    expect([sync.calls, seen]).toStrictEqual([["accept"], [OfferState.NONE]]);
  });

  it("declines the import and then clears the offer", async () => {
    const sync = new ScriptedSync(true);
    const seen: OfferState[] = [];
    new ImportChoice(sync, new OfferView(true, (next) => seen.push(next))).decline();
    await settled();
    expect([sync.calls, seen]).toStrictEqual([["decline"], [OfferState.NONE]]);
  });

  it("is pending while the view says an offer waits", () => {
    const choice = new ImportChoice(new ScriptedSync(true), new OfferView(true, () => undefined));
    expect(choice.isPending()).toBe(true);
  });
});
