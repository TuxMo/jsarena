import { DraftLinks } from "@src/server/sync/drafts/links";
import { DraftRow } from "@src/server/sync/drafts/row";
import { describe, expect, it } from "vitest";

const links = DraftLinks.grouping([{ draftKey: "battle:a", versionId: "v1" }]);
const data = {
  key: "battle:a",
  schemaVersion: 1,
  revision: 7,
  forkItemId: null,
  forkRevision: null,
};

describe("DraftRow", () => {
  it("builds a draft state without a fork source", () => {
    expect(new DraftRow(data, links).state()).toEqual({
      key: "battle:a",
      schemaVersion: 1,
      versionIds: ["v1"],
      forkSource: undefined,
    });
  });

  it("builds a fork source when both fork columns are set", () => {
    const row = new DraftRow({ ...data, forkItemId: "item-1", forkRevision: 3 }, links);
    expect(row.state().forkSource).toEqual({ itemId: "item-1", revision: 3 });
  });

  it("keeps the stored revision beside the draft", () => {
    const row = new DraftRow(data, DraftLinks.grouping([]));
    expect(row.stored().edit(row.state(), new Map()).revision).toBe(7);
  });
});
