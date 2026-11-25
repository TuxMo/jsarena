import { RequestTimeout } from "@src/app/api/deadline";
import { GalleryListing, LeaderboardListing } from "@src/app/api/endpoints/listings";
import { describe, expect, it } from "vitest";

const entry = {
  id: "i1",
  displayName: "Gloom",
  description: "Waits beside the exit.",
  ownerHandle: "ada",
  appearance: {
    seed: 7,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  firstPublishedAt: 100,
  revision: 2,
  rating: 1200,
  ranked: false,
  verifiedMatches: 0,
  verifiedWins: 0,
  forkedFrom: null,
};
describe("listings", () => {
  it("browses the gallery without a session and waits 10 seconds", () => {
    expect(GalleryListing.API.page(undefined).terms).toMatchObject({
      method: "GET",
      path: "/api/gallery",
      access: "public",
      timeoutMilliseconds: RequestTimeout.PATIENT.milliseconds(),
    });
  });

  it("asks for a later gallery page with its cursor", () => {
    expect(GalleryListing.API.page("abc=").terms.path).toBe("/api/gallery?cursor=abc%3D");
  });

  it("accepts a page of entries and rejects an entry with an extra field", () => {
    const shape = GalleryListing.API.page(undefined).response;
    const page = { items: [entry], nextCursor: null };
    const extra = { items: [{ ...entry, email: "a@b.c" }], nextCursor: null };
    expect([shape.parse(page).isAccepted(), shape.parse(extra).isAccepted()]).toEqual([
      true,
      false,
    ]);
  });

  it("accepts a fork link and an unavailable fork source", () => {
    const shape = GalleryListing.API.page(undefined).response;
    const link = { link: { itemId: "i0", handle: "bob" } };
    const items = [
      { ...entry, forkedFrom: link },
      { ...entry, forkedFrom: { unavailable: true } },
    ];
    expect(shape.parse({ items, nextCursor: "n" }).isAccepted()).toBe(true);
  });

  it("rejects a page of more than 50 entries", () => {
    const items = Array.from({ length: 51 }, () => entry);
    expect(
      GalleryListing.API.page(undefined).response.parse({ items, nextCursor: null }).isAccepted(),
    ).toBe(false);
  });

  it("reads the leaderboard with its own bots when signed in", () => {
    const shape = LeaderboardListing.API.page("c1").response;
    const page = {
      entries: [{ displayName: "Gloom", handle: "ada", rating: 1210 }],
      nextCursor: null,
      mine: [{ displayName: "Gloom", rating: 1210, rank: 4 }],
    };
    expect(LeaderboardListing.API.page("c1").terms).toMatchObject({
      path: "/api/leaderboard?cursor=c1",
      access: "public",
      timeoutMilliseconds: RequestTimeout.PATIENT.milliseconds(),
    });
    expect([
      shape.parse(page).isAccepted(),
      shape.parse({ ...page, extra: 1 }).isAccepted(),
    ]).toEqual([true, false]);
  });
});
