import { StoredDraft } from "@src/server/sync/drafts/stored";
import { describe, expect, it } from "vitest";

const incoming = {
  key: "battle:x",
  schemaVersion: 2,
  versionIds: ["b", "c"],
  forkSource: undefined,
};

describe("StoredDraft", () => {
  it("starts empty at revision zero for an incoming draft", () => {
    const edit = StoredDraft.empty(incoming).edit({ ...incoming, versionIds: [] }, new Map());
    expect(edit.revision).toBe(0);
    expect(edit.merged).toEqual({ ...incoming, versionIds: [] });
    expect(edit.dropped).toEqual([]);
  });

  it("lists every version identifier once, stored first", () => {
    const stored = new StoredDraft({ ...incoming, versionIds: ["a", "b"] }, 4);
    expect(stored.versionIdsWith(incoming)).toEqual(["a", "b", "c"]);
  });

  it("carries its revision into the edit it proposes", () => {
    const stored = new StoredDraft({ ...incoming, versionIds: [] }, 4);
    expect(stored.edit({ ...incoming, versionIds: [] }, new Map()).revision).toBe(4);
  });
});
