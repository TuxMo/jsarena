import { GallerySeeds } from "@src/features/gallery/gallery-seeds";
import { describe, expect, it } from "vitest";

describe("GallerySeeds", () => {
  it("lists 24 seeds", () => {
    expect(GallerySeeds.STANDARD.list()).toHaveLength(24);
  });

  it("starts at 1000 and steps by 7919", () => {
    expect(GallerySeeds.STANDARD.list().slice(0, 3)).toEqual([1000, 8919, 16838]);
  });
});
