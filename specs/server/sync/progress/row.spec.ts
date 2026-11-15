import { ProgressRow } from "@src/server/sync/progress/row";
import { describe, expect, it } from "vitest";

const entry = {
  key: "progress:l@1",
  schemaVersion: 2,
  payload: { solved: true },
  savedAt: 5,
  contentHash: "a".repeat(64),
};

describe("ProgressRow", () => {
  it("lists the stored columns with the payload as JSON text", () => {
    expect(ProgressRow.from(entry).values()).toEqual([
      "progress:l@1",
      2,
      '{"solved":true}',
      5,
      "a".repeat(64),
    ]);
  });

  it("restores the entry from its stored columns", () => {
    const columns = { ...entry, payloadJson: '{"solved":true}', payload: undefined };
    const { payload: _omitted, ...data } = columns;
    void _omitted;
    expect(new ProgressRow(data).stored()).toEqual(entry);
  });
});
