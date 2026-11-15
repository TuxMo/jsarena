import { AccountId } from "@src/core/identity/account-id";
import { DraftCommit } from "@src/server/sync/drafts/commit";
import { describe, expect, it } from "vitest";

const owner = AccountId.parse("acct");
const merged = {
  key: "battle:x",
  schemaVersion: 2,
  versionIds: ["keep"],
  forkSource: { itemId: "item-1", revision: 3 },
};
const change = { merged, dropped: ["gone"], revision: 4, now: 99 };

describe("DraftCommit", () => {
  const values = new DraftCommit(owner, change).queries().map((query) => query.values());

  it("orders insert, link, unlink, prune, then the revision bump", () => {
    expect(values).toHaveLength(5);
    expect(values[0]).toEqual(["acct", "battle:x", 2, "battle", "item-1", 3, 99]);
    expect(values[4]).toEqual([2, "item-1", 3, 99, "acct", "battle:x", 4]);
  });

  it("guards every link, unlink, and prune with the expected revision", () => {
    expect(values[1]).toEqual(["acct", "battle:x", "keep", "acct", "battle:x", 4]);
    expect(values[2]).toEqual(["acct", "battle:x", "gone", "acct", "battle:x", 4]);
    expect(values[3]).toEqual(["acct", "gone", "acct", "gone", "acct", "battle:x", 4]);
  });

  it("binds null fork columns for a draft without a fork source", () => {
    const plain = { ...change, merged: { ...merged, forkSource: undefined } };
    const first = new DraftCommit(owner, plain).queries()[0]?.values();
    expect(first?.slice(4, 6)).toEqual([null, null]);
  });
});
