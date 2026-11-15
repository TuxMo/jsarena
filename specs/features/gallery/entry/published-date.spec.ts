import { PublishedDate } from "@src/features/gallery/entry/published-date";
import { describe, expect, it } from "vitest";

const LATE_HALLOWEEN = Date.UTC(2026, 9, 31, 23, 59);

describe("PublishedDate", () => {
  it("writes the first-published date in words, in UTC", () => {
    expect(new PublishedDate(LATE_HALLOWEEN).text()).toBe("First published Oct 31, 2026");
  });

  it("writes the machine-readable day", () => {
    expect(new PublishedDate(LATE_HALLOWEEN).isoDay()).toBe("2026-10-31");
  });
});
