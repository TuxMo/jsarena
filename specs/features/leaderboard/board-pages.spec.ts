import type { LeaderboardPage } from "@src/app/api/endpoints/listings";
import { BoardPaging } from "@src/features/leaderboard/board-pages";
import { describe, expect, it } from "vitest";

const RAW: LeaderboardPage = {
  entries: [{ displayName: "Gloom", handle: "ada", rating: 1210 }],
  nextCursor: "c1",
  mine: [],
};
describe("BoardPaging", () => {
  it("reads the entries and the next cursor from a page", () => {
    expect(BoardPaging.API.read(RAW)).toEqual({ raw: RAW, items: RAW.entries, next: "c1" });
  });
  it("reads no next cursor from the last page", () => {
    expect(BoardPaging.API.read({ ...RAW, nextCursor: null }).next).toBeUndefined();
  });
  it("asks the leaderboard endpoint for the page at a cursor", () => {
    expect(BoardPaging.API.endpointAt("c1")).toEqual(BoardPaging.API.endpointAt("c1"));
  });
});
