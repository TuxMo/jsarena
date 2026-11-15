import { PageWindow } from "@src/server/paging/page-window";
import { describe, expect, it } from "vitest";

describe("PageWindow", () => {
  it("fetches one row more than it shows", () => {
    expect(PageWindow.STANDARD.fetchLimit()).toBe(51);
  });
  it("builds a page that shows fifty of the fetched rows", () => {
    const fetched = Array.from({ length: 51 }, (_unused, index) => index);
    expect(PageWindow.STANDARD.page(fetched).shown()).toHaveLength(50);
  });
});
