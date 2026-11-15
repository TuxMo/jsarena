import type { ItemFacts } from "@src/core/visibility/facts";
import { ItemStanding } from "@src/core/visibility/standing";
import { describe, expect, it } from "vitest";

const item: ItemFacts = {
  ownerId: "ada",
  visibility: "public",
  lifecycle: "active",
  moderation: "visible",
  currentRevision: 3,
};
const standing = (changes: Partial<ItemFacts>) => new ItemStanding({ ...item, ...changes });
describe("ItemStanding", () => {
  it("is public only for public items", () => {
    expect([standing({}).isPublic(), standing({ visibility: "private" }).isPublic()]).toEqual([
      true,
      false,
    ]);
  });
  it("is open when active and visible", () => {
    expect(standing({}).isOpen()).toBe(true);
  });
  it.each([{ lifecycle: "unpublished" }, { moderation: "hidden" }, { moderation: "taken_down" }])(
    "is not open when %j",
    (changes) => {
      expect(standing(changes as Partial<ItemFacts>).isOpen()).toBe(false);
    },
  );
  it("is owned by its owner only", () => {
    expect([standing({}).isOwnedBy("ada"), standing({}).isOwnedBy(undefined)]).toEqual([
      true,
      false,
    ]);
  });
  it("is at its current revision only", () => {
    expect([standing({}).isAtRevision(3), standing({}).isAtRevision(2)]).toEqual([true, false]);
  });
  it("reaches the owner of a hidden active item but not other people", () => {
    const hidden = standing({ moderation: "hidden" });
    expect([hidden.isReachableBy("ada"), hidden.isReachableBy("bob")]).toEqual([true, false]);
  });
  it("reaches nobody once unpublished", () => {
    expect(standing({ lifecycle: "unpublished" }).isReachableBy("ada")).toBe(false);
  });
});
