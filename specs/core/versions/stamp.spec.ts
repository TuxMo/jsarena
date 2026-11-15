import { Stamp } from "@src/core/versions/stamp";
import { describe, expect, it } from "vitest";

describe("Stamp", () => {
  it("places the later saved time first", () => {
    const newer = new Stamp(200, "aa");
    const older = new Stamp(100, "zz");
    expect(newer.compareTo(older)).toBeLessThan(0);
    expect(older.compareTo(newer)).toBeGreaterThan(0);
  });

  it("places the greater content hash first when saved times are equal", () => {
    const greater = new Stamp(100, "bb");
    const lesser = new Stamp(100, "aa");
    expect(greater.compareTo(lesser)).toBeLessThan(0);
    expect(lesser.compareTo(greater)).toBeGreaterThan(0);
  });

  it("treats equal stamps as equal", () => {
    const stamp = new Stamp(100, "aa");
    expect(stamp.compareTo(new Stamp(100, "aa"))).toBe(0);
  });
});
