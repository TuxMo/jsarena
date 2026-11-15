import { PageSize } from "@src/core/paging/page-size";
import { describe, expect, it } from "vitest";

describe("PageSize.STANDARD", () => {
  it("lists 50 entries per page", () => {
    expect(PageSize.STANDARD.limit()).toBe(50);
  });
});
