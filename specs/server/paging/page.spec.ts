import { PageSize } from "@src/core/paging/page-size";
import { Page } from "@src/server/paging/page";
import { describe, expect, it } from "vitest";

const rows = (count: number) => Array.from({ length: count }, (_unused, index) => index);
const page = (count: number) => new Page(rows(count), PageSize.STANDARD);
describe("Page", () => {
  it("shows at most fifty rows", () => {
    expect(page(51).shown()).toHaveLength(50);
  });
  it("names the last shown row as the boundary when more rows follow", () => {
    expect(page(51).boundary()).toBe(49);
  });
  it("has no boundary when every row is shown", () => {
    expect(page(50).boundary()).toBeUndefined();
  });
  it("names the first row beyond the page as the overflow", () => {
    expect(page(51).overflow()).toBe(50);
  });
  it("has no overflow when every row is shown", () => {
    expect(page(50).overflow()).toBeUndefined();
  });
});
