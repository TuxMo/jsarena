import { DraftLinks } from "@src/server/sync/drafts/links";
import { describe, expect, it } from "vitest";

describe("DraftLinks", () => {
  const links = DraftLinks.grouping([
    { draftKey: "battle:a", versionId: "v2" },
    { draftKey: "battle:b", versionId: "v9" },
    { draftKey: "battle:a", versionId: "v1" },
  ]);

  it("groups version identifiers by draft key keeping the row order", () => {
    expect(links.idsOf("battle:a")).toEqual(["v2", "v1"]);
    expect(links.idsOf("battle:b")).toEqual(["v9"]);
  });

  it("answers no identifiers for a draft without links", () => {
    expect(links.idsOf("battle:none")).toEqual([]);
  });
});
