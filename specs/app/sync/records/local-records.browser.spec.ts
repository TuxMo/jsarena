import { LocalDrafts } from "@src/app/sync/records/local-drafts";
import { LocalRecords } from "@src/app/sync/records/local-records";
import { DraftSnapshot } from "@src/app/sync/records/versions/draft-snapshot";
import { VersionLedger } from "@src/app/sync/records/versions/version-ledger";
import { type Draft, LocalDraft } from "@src/core/storage/draft";
import { LocalStore } from "@src/core/storage/local-store";
import { describe, expect, it } from "vitest";

const APPEARANCE = {
  seed: 3,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const KEY = "learn:variables:javascript";

function draftOf(source: string, updatedAt: number, earlier: readonly string[] = []): Draft {
  const strategy = (text: string) => ({ language: "javascript", source: text });
  const draft = LocalDraft.fresh(strategy(source), APPEARANCE, updatedAt).record();
  return { ...draft, history: earlier.map(strategy) };
}

async function fixture() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const drafts = new LocalDrafts(store);
  return { store, drafts, records: new LocalRecords(drafts, new VersionLedger(store)) };
}

describe("LocalRecords", () => {
  it("reads nothing for a key with no draft", async () => {
    expect(await (await fixture()).records.read(KEY)).toBeUndefined();
  });

  it("describes a stored draft as its newest-first versions", async () => {
    const { drafts, records } = await fixture();
    await drafts.write(KEY, draftOf("now", 100, ["before"]));
    const held = await records.read(KEY);
    expect(held?.versionIds().map((id) => held.version(id)?.source)).toEqual(["now", "before"]);
  });

  it("describes an unchanged draft the same way every time", async () => {
    const { drafts, records } = await fixture();
    await drafts.write(KEY, draftOf("now", 100, ["before"]));
    const first = await records.read(KEY);
    const second = await records.read(KEY);
    expect(second?.versionIds()).toEqual(first?.versionIds());
  });

  it("keeps the saved time of a strategy that moves into the history", async () => {
    const { drafts, records } = await fixture();
    await drafts.write(KEY, draftOf("first", 100));
    const before = await records.read(KEY);
    await drafts.write(KEY, draftOf("second", 200, ["first"]));
    const after = await records.read(KEY);
    expect(after?.versionIds()[1]).toBe(before?.versionIds()[0]);
  });

  it("describes a draft whose remembered versions are damaged", async () => {
    const { store, drafts, records } = await fixture();
    await store.write(`sync:versions:${KEY}`, [{ junk: true }, "text"]);
    await drafts.write(KEY, draftOf("now", 100));
    expect((await records.read(KEY))?.versionIds()).toHaveLength(1);
  });

  it("describes a draft whose remembered versions are not a list", async () => {
    const { store, drafts, records } = await fixture();
    await store.write(`sync:versions:${KEY}`, "damaged");
    await drafts.write(KEY, draftOf("now", 100));
    expect((await records.read(KEY))?.versionIds()).toHaveLength(1);
  });

  it("writes merged versions back as the draft, newest as the strategy", async () => {
    const { drafts, records } = await fixture();
    await drafts.write(KEY, draftOf("old", 100));
    await records.apply(KEY, await new DraftSnapshot(draftOf("new", 500, ["old"]), []).versions());
    expect(await drafts.read(KEY)).toMatchObject({
      strategy: { source: "new" },
      history: [{ source: "old" }],
      updatedAt: 500,
    });
  });

  it("leaves the draft alone when no usable version arrives", async () => {
    const { drafts, records } = await fixture();
    await drafts.write(KEY, draftOf("kept", 100));
    await records.apply(KEY, []);
    expect((await drafts.read(KEY))?.strategy.source).toBe("kept");
  });

  it("lists the keys of local drafts and nothing else", async () => {
    const { store, drafts, records } = await fixture();
    await drafts.write(KEY, draftOf("a", 1));
    await drafts.write("battle:one", draftOf("b", 1));
    await store.write("progress:lesson@1", {});
    await store.write("sync:queue", {});
    expect([...(await records.keys())].sort()).toEqual(["battle:one", KEY]);
  });
});
