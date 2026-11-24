import { PortraitSize } from "@src/core/ui/portrait-size";
import { describe, expect, it } from "vitest";

describe("PortraitSize", () => {
  it("measures the roster portrait smaller than the bot page portrait", () => {
    expect(PortraitSize.ROSTER.pixels()).toBeLessThan(PortraitSize.BOT_PAGE.pixels());
  });
  it("orders the gallery cell below the gallery entry", () => {
    expect(PortraitSize.GALLERY_CELL.pixels()).toBeLessThan(PortraitSize.GALLERY_ENTRY.pixels());
  });
  it("gives a published card a prominent portrait", () => {
    expect(PortraitSize.GALLERY_ENTRY.pixels()).toBe(112);
  });
});
