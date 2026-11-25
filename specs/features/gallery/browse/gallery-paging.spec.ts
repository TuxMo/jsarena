import { GalleryPaging } from "@src/features/gallery/browse/gallery-paging";
import { describe, expect, it } from "vitest";

const RAW = { items: [], nextCursor: "after-7" };

describe("GalleryPaging", () => {
  it("reads the next cursor of a page", () => {
    expect(GalleryPaging.API.read(RAW).next).toBe("after-7");
  });

  it("reads no next cursor from the last page", () => {
    expect(GalleryPaging.API.read({ ...RAW, nextCursor: null }).next).toBeUndefined();
  });

  it("asks for the first page when there is no cursor", () => {
    expect(GalleryPaging.API.endpointAt(undefined).terms.path).toBe(
      "/api/gallery?search=&silhouette=all&ranking=all&sort=newest",
    );
  });
});
