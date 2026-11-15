import { VersionIds } from "@src/app/sync/records/merge/version-ids";
import { describe, expect, it } from "vitest";

describe("VersionIds", () => {
  it("is the same as another list holding the same identifiers in any order", () => {
    expect(new VersionIds(["a", "b"]).sameAs(new VersionIds(["b", "a"]))).toBe(true);
  });

  it("differs when an identifier is missing or different", () => {
    const ids = new VersionIds(["a", "b"]);
    expect([ids.sameAs(new VersionIds(["a"])), ids.sameAs(new VersionIds(["a", "c"]))]).toEqual([
      false,
      false,
    ]);
  });
});
