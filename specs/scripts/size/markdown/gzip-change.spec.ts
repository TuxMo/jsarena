import { describe, expect, it } from "vitest";
import { GzipChange } from "../../../../scripts/size/markdown/gzip-change.ts";

describe("GzipChange", () => {
  it("signs growth with a plus", () => {
    expect(new GzipChange(2048).text()).toBe("+2.0 KiB");
  });
  it("signs shrinkage with a minus", () => {
    expect(new GzipChange(-1024).text()).toBe("-1.0 KiB");
  });
  it("has no text when nothing changed", () => {
    expect(new GzipChange(0).text()).toBeUndefined();
  });
});
