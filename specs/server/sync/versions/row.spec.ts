import { VersionRow } from "@src/server/sync/versions/row";
import { describe, expect, it } from "vitest";

const version = {
  id: "v1",
  language: "javascript",
  source: "x",
  metadata: { note: "n" },
  contentHash: "a".repeat(64),
  savedAt: 5,
};

describe("VersionRow", () => {
  it("lists the stored columns with the metadata as JSON text", () => {
    expect(VersionRow.from(version).values()).toEqual([
      "v1",
      "javascript",
      "x",
      '{"note":"n"}',
      "a".repeat(64),
      5,
    ]);
  });

  it("restores the version from its stored columns", () => {
    const { metadata: _omitted, ...rest } = version;
    void _omitted;
    expect(new VersionRow({ ...rest, metadataJson: '{"note":"n"}' }).stored()).toEqual(version);
  });
});
