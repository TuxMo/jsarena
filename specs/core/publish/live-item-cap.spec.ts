import { LiveItemCap } from "@src/core/publish/live-item-cap";
import { describe, expect, it } from "vitest";

describe("LiveItemCap", () => {
  it.each([
    [0, true],
    [19, true],
    [20, false],
    [21, false],
  ])("allows another item when %i are live: %j", (liveItems, allowed) => {
    expect(LiveItemCap.STANDARD.allows(liveItems)).toBe(allowed);
  });

  it("caps the live items of one owner at twenty", () => {
    expect(LiveItemCap.STANDARD.maximum()).toBe(20);
  });
});
