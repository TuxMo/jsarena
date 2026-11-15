import { ApiPath } from "@src/app/api/endpoints/path";
import { describe, expect, it } from "vitest";

describe("ApiPath", () => {
  it("appends an encoded segment to a base path", () => {
    expect(ApiPath.of("/api/versions").child("a/b c")).toBe("/api/versions/a%2Fb%20c");
  });
  it("leaves the first page without a query", () => {
    expect(ApiPath.of("/api/gallery").page(undefined)).toBe("/api/gallery");
  });
  it("puts an encoded cursor in the query", () => {
    expect(ApiPath.of("/api/gallery").page("a&b=c")).toBe("/api/gallery?cursor=a%26b%3Dc");
  });
  it("joins several encoded segments under the base path", () => {
    expect(ApiPath.of("/api").child("sync", "a b")).toBe("/api/sync/a%20b");
  });
  it("puts the cursor after the segments of a listing", () => {
    expect(ApiPath.of("/api").page("c1", "sync", "drafts")).toBe("/api/sync/drafts?cursor=c1");
  });
});
