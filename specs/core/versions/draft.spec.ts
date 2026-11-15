import { Draft, type DraftState } from "@src/core/versions/draft";
import { DraftVersionLimit } from "@src/core/versions/draft-versions";
import type { StrategyVersion } from "@src/core/versions/version";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function version(id: string, savedAt: number, contentHash = "aa"): StrategyVersion {
  return { id, language: "javascript", source: id, metadata: {}, contentHash, savedAt };
}

function draft(versionIds: readonly string[], overrides: Partial<DraftState> = {}): Draft {
  return new Draft({
    key: "battle:d",
    schemaVersion: 1,
    versionIds,
    forkSource: undefined,
    ...overrides,
  });
}

function indexOf(versions: readonly StrategyVersion[]) {
  return new Map(versions.map((candidate) => [candidate.id, candidate]));
}

describe("Draft.merge", () => {
  it("unions identifier sets ordered newest first", () => {
    const all = [version("a", 1), version("b", 2), version("c", 3)];
    const merged = draft(["a", "c"]).merge(draft(["b", "c"]), indexOf(all));
    expect(merged.draft.state().versionIds).toEqual(["c", "b", "a"]);
    expect(merged.dropped).toEqual([]);
  });

  it("keeps the current version and ten earlier versions after the union", () => {
    const all = Array.from({ length: 13 }, (_, index) => version(`v${index}`, index));
    const left = draft(all.slice(0, 7).map((item) => item.id));
    const right = draft(all.slice(5).map((item) => item.id));
    const merged = left.merge(right, indexOf(all));
    expect(DraftVersionLimit.STANDARD.limit()).toBe(11);
    expect(merged.draft.state().versionIds).toHaveLength(11);
    expect(merged.draft.state().versionIds[0]).toBe("v12");
    expect(merged.dropped).toEqual(["v1", "v0"]);
  });

  it("breaks equal saved times by the greater content hash", () => {
    const all = [version("a", 5, "aa"), version("b", 5, "bb")];
    const merged = draft(["a"]).merge(draft(["b"]), indexOf(all));
    expect(merged.draft.state().versionIds).toEqual(["b", "a"]);
  });

  it("skips identifiers the lookup cannot resolve", () => {
    const merged = draft(["a", "missing"]).merge(draft([]), indexOf([version("a", 1)]));
    expect(merged.draft.state().versionIds).toEqual(["a"]);
  });

  it("is commutative", () => {
    const all = [version("a", 1), version("b", 2), version("c", 3)];
    const forward = draft(["a", "b"]).merge(draft(["c"]), indexOf(all));
    const backward = draft(["c"]).merge(draft(["a", "b"]), indexOf(all));
    expect(forward.draft.state()).toEqual(backward.draft.state());
    expect(forward.dropped).toEqual(backward.dropped);
  });

  it("is idempotent", () => {
    const all = [version("a", 1), version("b", 2)];
    const once = draft(["a", "b"]).merge(draft(["a", "b"]), indexOf(all));
    const twice = once.draft.merge(once.draft, indexOf(all));
    expect(twice.draft.state()).toEqual(once.draft.state());
  });

  it("keeps the fork source from whichever side has one", () => {
    const fork = { itemId: "item", revision: 2 };
    const all = [version("a", 1)];
    const merged = draft(["a"]).merge(draft(["a"], { forkSource: fork }), indexOf(all));
    expect(merged.draft.state().forkSource).toEqual(fork);
    expect(
      draft(["a"], { forkSource: fork })
        .merge(draft(["a"]), indexOf(all))
        .draft.state().forkSource,
    ).toEqual(fork);
  });

  it("keeps the key and the greater schema version", () => {
    const merged = draft([], { schemaVersion: 1 }).merge(
      draft([], { schemaVersion: 2 }),
      indexOf([]),
    );
    expect(merged.draft.state().key).toBe("battle:d");
    expect(merged.draft.state().schemaVersion).toBe(2);
  });
});
describe("Draft.merge properties", () => {
  const universe = Array.from({ length: 20 }, (_, index) => `v${index}`);
  const stamped = fc
    .array(
      fc.record({
        savedAt: fc.integer({ min: 0, max: 5 }),
        contentHash: fc.constantFrom("aa", "bb", "cc"),
      }),
      {
        minLength: universe.length,
        maxLength: universe.length,
      },
    )
    .map((stamps) => universe.map((id, index) => ({ ...version(id, 0), ...stamps[index] })));
  const selection = fc.subarray(universe);
  const idsOf = (merged: { draft: Draft }) => merged.draft.state().versionIds;

  it("merges commutatively and idempotently", () => {
    fc.assert(
      fc.property(stamped, selection, selection, (versions, first, second) => {
        const index = indexOf(versions);
        const [left, right] = [draft(first), draft(second)];
        expect(idsOf(left.merge(right, index))).toEqual(idsOf(right.merge(left, index)));
        expect(idsOf(left.merge(left, index))).toEqual(idsOf(left.merge(draft([]), index)));
      }),
    );
  });

  it("merges associatively whatever the grouping", () => {
    fc.assert(
      fc.property(stamped, selection, selection, selection, (versions, first, second, third) => {
        const index = indexOf(versions);
        const [a, b, c] = [draft(first), draft(second), draft(third)];
        const grouped = a.merge(b, index).draft.merge(c, index);
        expect(idsOf(grouped)).toEqual(idsOf(a.merge(b.merge(c, index).draft, index)));
      }),
    );
  });

  it("converges to the same set whether local merges into remote or remote into local", () => {
    fc.assert(
      fc.property(stamped, selection, selection, (versions, local, remote) => {
        const index = indexOf(versions);
        const intoRemote = draft(remote).merge(draft(local), index).draft;
        const intoLocal = draft(local).merge(draft(remote), index).draft;
        expect(new Set(idsOf({ draft: intoRemote }))).toEqual(new Set(idsOf({ draft: intoLocal })));
      }),
    );
  });

  const forkSource = fc.option(
    fc.record({
      itemId: fc.constantFrom("item-a", "item-b", "item-c"),
      revision: fc.integer({ min: 1, max: 12 }),
    }),
    { nil: undefined },
  );
  it("picks the same fork source whichever draft merges into the other", () => {
    fc.assert(
      fc.property(forkSource, forkSource, (first, second) => {
        const [left, right] = [draft([], { forkSource: first }), draft([], { forkSource: second })];
        const forward = left.merge(right, indexOf([])).draft.state().forkSource;
        expect(forward).toEqual(right.merge(left, indexOf([])).draft.state().forkSource);
      }),
      { numRuns: 200 },
    );
  });
  it("picks the same fork source whatever the grouping of three drafts", () => {
    fc.assert(
      fc.property(forkSource, forkSource, forkSource, (first, second, third) => {
        const index = indexOf([]);
        const a = draft([], { forkSource: first });
        const b = draft([], { forkSource: second });
        const c = draft([], { forkSource: third });
        const grouped = a.merge(b, index).draft.merge(c, index).draft.state().forkSource;
        expect(grouped).toEqual(a.merge(b.merge(c, index).draft, index).draft.state().forkSource);
      }),
      { numRuns: 200 },
    );
  });
  it("keeps the eleven newest and drops the two oldest when thirteen exist", () => {
    const all = Array.from({ length: 13 }, (_, index) => version(`t${index}`, index * 10));
    const merged = draft(
      all.map((item) => item.id),
      { schemaVersion: 1 },
    ).merge(draft([], { schemaVersion: 1 }), indexOf(all));
    expect(idsOf(merged)).toEqual([
      "t12",
      "t11",
      "t10",
      "t9",
      "t8",
      "t7",
      "t6",
      "t5",
      "t4",
      "t3",
      "t2",
    ]);
    expect(merged.dropped).toEqual(["t1", "t0"]);
  });

  it("keeps the newest eleven by saved time and drops exactly the rest", () => {
    const distinct = fc.uniqueArray(fc.integer({ min: 0, max: 10_000 }), {
      minLength: 1,
      maxLength: 25,
    });
    fc.assert(
      fc.property(distinct, (times) => {
        const versions = times.map((savedAt, index) => version(`n${index}`, savedAt));
        const newestFirst = [...versions]
          .sort((first, second) => second.savedAt - first.savedAt)
          .map((item) => item.id);
        const merged = draft(versions.map((item) => item.id)).merge(draft([]), indexOf(versions));
        expect(idsOf(merged)).toEqual(newestFirst.slice(0, 11));
        expect(merged.dropped).toEqual(newestFirst.slice(11));
      }),
    );
  });

  it("breaks a saved-time tie by the greater content hash first", () => {
    const hashes = fc.uniqueArray(fc.string({ minLength: 1, maxLength: 4 }), {
      minLength: 2,
      maxLength: 8,
    });
    fc.assert(
      fc.property(hashes, (names) => {
        const versions = names.map((hash) => version(`id-${hash}`, 7, hash));
        const expected = [...names]
          .sort()
          .reverse()
          .map((hash) => `id-${hash}`);
        const merged = draft(versions.map((item) => item.id)).merge(draft([]), indexOf(versions));
        expect(idsOf(merged)).toEqual(expected);
      }),
    );
  });
});
