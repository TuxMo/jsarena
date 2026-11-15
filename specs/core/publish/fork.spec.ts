import { PublishProblem } from "@src/core/problems/code";
import { ForkSource, ForkTarget } from "@src/core/publish/fork";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("ForkTarget.validate", () => {
  it("accepts an existing revision of a public item", () => {
    expect(new ForkTarget({ visibility: "public" }).validate()).toEqual({ ok: true });
  });

  it("rejects a revision that does not exist", () => {
    expect(new ForkTarget(undefined).validate()).toEqual({
      ok: false,
      code: PublishProblem.FORK_INVALID,
    });
  });

  it("rejects a revision of a private item", () => {
    expect(new ForkTarget({ visibility: "private" }).validate()).toEqual({
      ok: false,
      code: PublishProblem.FORK_INVALID,
    });
  });
});

const source = {
  itemId: "item-1",
  ownerId: "owner",
  handle: "ada",
  visibility: "public",
  lifecycle: "active",
  moderation: "visible",
  currentRevision: 1,
  ownerStatus: "active",
} as const;

describe("ForkSource.view", () => {
  it("links to an available source with its owner handle", () => {
    expect(new ForkSource(source).view()).toEqual({ link: { itemId: "item-1", handle: "ada" } });
  });

  it.each([
    ["deleted", undefined],
    ["unpublished", { ...source, lifecycle: "unpublished" }],
    ["taken down", { ...source, moderation: "taken_down" }],
    ["hidden", { ...source, moderation: "hidden" }],
    ["banned owner", { ...source, ownerStatus: "banned" }],
    ["private", { ...source, visibility: "private" }],
  ] as const)("shows no link and no handle for a %s source", (_name, fork) => {
    expect(new ForkSource(fork).view()).toEqual({ unavailable: true });
  });
});

const names = fc.stringMatching(/^[a-z0-9-]{1,20}$/);
const degradations = fc.constantFrom(
  { visibility: "private" },
  { lifecycle: "unpublished" },
  { moderation: "hidden" },
  { moderation: "taken_down" },
  { ownerStatus: "banned" },
);
describe("ForkSource.view properties", () => {
  it("links to any available source with exactly its item id and handle", () => {
    fc.assert(
      fc.property(names, names, (itemId, handle) => {
        const view = new ForkSource({ ...source, itemId, handle }).view();
        expect(view).toEqual({ link: { itemId, handle } });
      }),
    );
  });
  it("never reveals the item id or handle of an unavailable source", () => {
    fc.assert(
      fc.property(names, names, degradations, (itemId, handle, degradation) => {
        const view = new ForkSource({ ...source, itemId, handle, ...degradation } as never).view();
        expect(view).toEqual({ unavailable: true });
      }),
    );
  });
  it("accepts a fork target exactly when it is a public revision", () => {
    fc.assert(
      fc.property(fc.constantFrom("public", "private"), (visibility) => {
        const { ok } = new ForkTarget({ visibility }).validate();
        expect(ok).toBe(visibility === "public");
      }),
    );
  });
});
