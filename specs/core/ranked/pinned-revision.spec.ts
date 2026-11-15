import { PinnedRevision } from "@src/core/ranked/pinned-revision";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("PinnedRevision", () => {
  it("hands back its item and revision at the boundary", () => {
    expect(new PinnedRevision("mine", 2).record()).toEqual({ itemId: "mine", revision: 2 });
  });
  it("equals a pin of the same item and revision only", () => {
    const pin = new PinnedRevision("mine", 2);
    const others = [new PinnedRevision("mine", 2), new PinnedRevision("mine", 3)];
    expect(others.map((other) => pin.equals(other))).toEqual([true, false]);
  });
  it.each(["", "has space", "a".repeat(65)])("rejects the item id %j", (itemId) => {
    expect(() => new PinnedRevision(itemId, 1)).toThrow(RangeError);
  });
  it.each([0, -1, 1.5, Number.NaN, 1_000_001])("rejects the revision %j", (revision) => {
    expect(() => new PinnedRevision("mine", revision)).toThrow(RangeError);
  });
});

const itemIds = fc.stringMatching(/^[A-Za-z0-9_-]{1,64}$/);
const revisions = fc.integer({ min: 1, max: 1_000_000 });
describe("PinnedRevision properties", () => {
  it("hands back exactly the item and revision it was pinned with", () => {
    fc.assert(
      fc.property(itemIds, revisions, (itemId, revision) => {
        expect(new PinnedRevision(itemId, revision).record()).toEqual({ itemId, revision });
      }),
    );
  });
  it("equals another pin exactly when item and revision both match", () => {
    fc.assert(
      fc.property(itemIds, revisions, itemIds, revisions, (idA, revA, idB, revB) => {
        const same = new PinnedRevision(idA, revA).equals(new PinnedRevision(idB, revB));
        expect(same).toBe(idA === idB && revA === revB);
      }),
    );
  });
});
