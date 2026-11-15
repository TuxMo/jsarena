import { describe, expect, it } from "vitest";
import { Place } from "../../../../scripts/standards/report/place.ts";

describe("Place", () => {
  it("describes itself as file:line", () => {
    expect(new Place("src/a.ts", 3).describe()).toBe("src/a.ts:3");
  });

  it("orders by file, then by line", () => {
    expect(new Place("a.ts", 9).compareTo(new Place("b.ts", 1))).toBeLessThan(0);
    expect(new Place("a.ts", 9).compareTo(new Place("a.ts", 2))).toBeGreaterThan(0);
    expect(new Place("a.ts", 2).compareTo(new Place("a.ts", 2))).toBe(0);
  });
});
