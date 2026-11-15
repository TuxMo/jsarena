import type { ForkSourceFacts } from "@src/core/publish/fork";
import { ForkLinks } from "@src/server/gallery/catalogue/fork-links";
import { describe, expect, it } from "vitest";

const source = (overrides: Partial<ForkSourceFacts> = {}): ForkSourceFacts => ({
  itemId: "origin",
  handle: "bob",
  ownerId: "bob",
  ownerStatus: "active",
  visibility: "public",
  lifecycle: "active",
  moderation: "visible",
  currentRevision: 1,
  ...overrides,
});

describe("ForkLinks", () => {
  it("has no fork view for an item that was not forked", () => {
    expect(new ForkLinks([source()]).viewOf(null)).toBeNull();
  });

  it("links an available source with its owner handle", () => {
    expect(new ForkLinks([source()]).viewOf("origin")).toEqual({
      link: { itemId: "origin", handle: "bob" },
    });
  });

  it("marks a hidden source unavailable", () => {
    const links = new ForkLinks([source({ moderation: "hidden" })]);
    expect(links.viewOf("origin")).toEqual({ unavailable: true });
  });

  it("marks a source that is not known unavailable", () => {
    expect(new ForkLinks([]).viewOf("origin")).toEqual({ unavailable: true });
  });
});
