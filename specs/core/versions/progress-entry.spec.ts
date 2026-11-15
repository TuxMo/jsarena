import { ProgressEntry } from "@src/core/versions/progress-entry";
import { describe, expect, it } from "vitest";

const entry = (savedAt: number, contentHash: string) =>
  new ProgressEntry({ key: "progress:blind-hunter@1", savedAt, contentHash });

describe("ProgressEntry.merge", () => {
  it("keeps the entry with the later saved time", () => {
    const newer = entry(200, "aa");
    const older = entry(100, "zz");
    expect(older.merge(newer)).toBe(newer);
    expect(newer.merge(older)).toBe(newer);
  });

  it("keeps the greater content hash when saved times are equal", () => {
    const greater = entry(100, "bb");
    const lesser = entry(100, "aa");
    expect(lesser.merge(greater)).toBe(greater);
    expect(greater.merge(lesser)).toBe(greater);
  });

  it("leaves an entry unchanged when merged with itself", () => {
    const only = entry(100, "aa");
    expect(only.merge(only)).toBe(only);
  });
});
