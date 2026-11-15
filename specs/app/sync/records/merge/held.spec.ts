import { Held } from "@src/app/sync/records/merge/held";
import type { StrategyVersion } from "@src/core/versions/version";
import { describe, expect, it } from "vitest";

const KEY = "battle:one";

function version(id: string): StrategyVersion {
  return { id, language: "javascript", source: id, metadata: {}, contentHash: id, savedAt: 1 };
}

describe("Held", () => {
  it("describes versions as a draft listing their identifiers in order", () => {
    const held = Held.from(KEY, [version("b"), version("a")]);
    expect([held.versionIds(), held.draft().key]).toEqual([["b", "a"], KEY]);
  });

  it("tells which versions it holds and which identifiers its draft lists", () => {
    const listed = { ...Held.from(KEY, []).draft(), versionIds: ["a", "broken"] };
    const held = new Held(listed, new Map([["a", version("a")]]));
    expect([held.has("a"), held.has("broken"), held.lists("broken"), held.lists("c")]).toEqual([
      true,
      false,
      true,
      false,
    ]);
  });

  it("finds a held version by identifier", () => {
    const held = Held.from(KEY, [version("a")]);
    expect([held.version("a")?.id, held.version("z")]).toEqual(["a", undefined]);
  });

  it("indexes the versions of both sides, preferring the other side", () => {
    const mine = Held.from(KEY, [version("a")]);
    const theirs = Held.from(KEY, [{ ...version("a"), savedAt: 9 }, version("b")]);
    const index = mine.indexWith(theirs);
    expect([[...index.keys()], index.get("a")?.savedAt]).toEqual([["a", "b"], 9]);
  });

  it("swaps in another draft while keeping its versions", () => {
    const held = Held.from(KEY, [version("a")]);
    const replaced = held.withDraft({ ...held.draft(), versionIds: ["a", "b"] });
    expect([replaced.versionIds(), replaced.has("a")]).toEqual([["a", "b"], true]);
  });
});
