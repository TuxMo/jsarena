import { type ItemFacts, type OwnerFacts, Visibilities } from "@src/core/visibility/facts";
import { Listing } from "@src/core/visibility/listing";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const item: ItemFacts = {
  ownerId: "owner",
  visibility: "public",
  lifecycle: "active",
  moderation: "visible",
  currentRevision: 3,
};
const owner: OwnerFacts = { status: "active" };

describe("Listing.isListed", () => {
  it("accepts a public, live, visible item of an active owner", () => {
    expect(new Listing(item, owner).isListed()).toBe(true);
  });

  it("rejects a private item", () => {
    expect(new Listing({ ...item, visibility: "private" }, owner).isListed()).toBe(false);
  });

  it("rejects an unpublished item", () => {
    expect(new Listing({ ...item, lifecycle: "unpublished" }, owner).isListed()).toBe(false);
  });

  it.each(["hidden", "taken_down"] as const)("rejects a %s item", (moderation) => {
    expect(new Listing({ ...item, moderation }, owner).isListed()).toBe(false);
  });

  it("rejects an item of an inactive owner", () => {
    expect(new Listing(item, { status: "banned" }).isListed()).toBe(false);
  });
});

describe("Listing.isOnLadderAt", () => {
  it("accepts the current revision of a listable item", () => {
    expect(new Listing(item, owner).isOnLadderAt(3)).toBe(true);
  });

  it.each([1, 2, 4])("rejects revision %i that is not the current revision", (revision) => {
    expect(new Listing(item, owner).isOnLadderAt(revision)).toBe(false);
  });

  it("rejects the current revision of an unpublished item", () => {
    expect(new Listing({ ...item, lifecycle: "unpublished" }, owner).isOnLadderAt(3)).toBe(false);
  });

  it("rejects the current revision of a hidden item", () => {
    expect(new Listing({ ...item, moderation: "hidden" }, owner).isOnLadderAt(3)).toBe(false);
  });

  it("rejects the current revision of an item whose owner is banned", () => {
    expect(new Listing(item, { status: "banned" }).isOnLadderAt(3)).toBe(false);
  });
});

describe("Listing.isListed for links", () => {
  it("links to a listed item", () => {
    expect(new Listing(item, owner).isListed()).toBe(true);
  });

  it("does not link to a hidden item", () => {
    expect(new Listing({ ...item, moderation: "hidden" }, owner).isListed()).toBe(false);
  });
});
describe("Listing.isReachableBy", () => {
  it("reaches a live visible item for a stranger and for nobody signed in", () => {
    expect(new Listing(item, owner).isReachableBy("stranger")).toBe(true);
    expect(new Listing(item, owner).isReachableBy(undefined)).toBe(true);
  });
  it.each(["hidden", "taken_down"] as const)("hides a %s item from a stranger", (moderation) => {
    expect(new Listing({ ...item, moderation }, owner).isReachableBy("stranger")).toBe(false);
    expect(new Listing({ ...item, moderation }, owner).isReachableBy(undefined)).toBe(false);
  });
  it.each(["hidden", "taken_down"] as const)("shows a %s item to its owner", (moderation) => {
    expect(new Listing({ ...item, moderation }, owner).isReachableBy("owner")).toBe(true);
  });
  it("hides an unpublished item from everyone, its owner included", () => {
    const unpublished = new Listing({ ...item, lifecycle: "unpublished" }, owner);
    expect(unpublished.isReachableBy("owner")).toBe(false);
    expect(unpublished.isReachableBy("stranger")).toBe(false);
  });
});

const degradations = fc.constantFrom(
  { visibility: "private" },
  { lifecycle: "unpublished" },
  { moderation: "hidden" },
  { moderation: "taken_down" },
) as fc.Arbitrary<Partial<ItemFacts>>;
const revisions = fc.integer({ min: 1, max: 1_000_000 });
describe("Listing properties", () => {
  it("never lists or ladders an item with any single disqualifying fact", () => {
    fc.assert(
      fc.property(degradations, revisions, (degradation, revision) => {
        const degraded = new Listing({ ...item, ...degradation, currentRevision: revision }, owner);
        expect(degraded.isListed()).toBe(false);
        expect(degraded.isOnLadderAt(revision)).toBe(false);
      }),
    );
  });
  it("never ladders an item whose owner is banned", () => {
    fc.assert(
      fc.property(revisions, (revision) => {
        const banned = new Listing({ ...item, currentRevision: revision }, { status: "banned" });
        expect(banned.isListed()).toBe(false);
        expect(banned.isOnLadderAt(revision)).toBe(false);
      }),
    );
  });
  it("ladders only the current revision of a listed item", () => {
    fc.assert(
      fc.property(revisions, revisions, (current, asked) => {
        const listing = new Listing({ ...item, currentRevision: current }, owner);
        expect(listing.isOnLadderAt(asked)).toBe(current === asked);
      }),
    );
  });
  it("lets only the owner reach an item that moderation withheld", () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z]{1,6}$/).filter((name) => name !== "o"),
        fc.constantFrom("hidden", "taken_down"),
        (requester, moderation) => {
          const withheld = new Listing({ ...item, ownerId: "o", moderation }, owner);
          expect(withheld.isReachableBy(requester)).toBe(false);
          expect(withheld.isReachableBy("o")).toBe(true);
        },
      ),
    );
  });
  it("rejects every visibility name other than the supported ones", () => {
    fc.assert(
      fc.property(
        fc.string().filter((name) => !Visibilities.ALL.names().includes(name as "public")),
        (name) => {
          const unsupported = { ...item, visibility: name } as unknown as ItemFacts;
          expect(() => new Listing(unsupported, owner).isListed()).toThrow(RangeError);
        },
      ),
    );
  });
});
