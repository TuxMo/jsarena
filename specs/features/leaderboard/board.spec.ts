import type { LeaderboardPage } from "@src/app/api/endpoints/listings";
import { Delivered } from "@src/app/api/outcome";
import { PageState } from "@src/app/remote/page/page-state";
import { Paged } from "@src/app/remote/page/paged";
import { Board } from "@src/features/leaderboard/board";
import { describe, expect, it, vi } from "vitest";

type Entry = LeaderboardPage["entries"][number];
const ENTRY: Entry = { displayName: "Gloom", handle: "ada", rating: 1210 };
const MINE = [{ displayName: "Deep Gloom", rating: 1100, rank: 120 }];
const read = (raw: LeaderboardPage) => ({
  raw,
  items: raw.entries,
  next: raw.nextCursor ?? undefined,
});
function boardOf(page: LeaderboardPage, loadNext = vi.fn()): Board {
  const state = PageState.first<LeaderboardPage, Entry>().settled(
    new Delivered(page),
    undefined,
    read,
  );
  return new Board(new Paged(state, loadNext));
}
describe("Board", () => {
  it("has rows once a page with entries arrived", () => {
    const board = boardOf({ entries: [ENTRY], nextCursor: null, mine: [] });
    expect([board.hasRows(), board.rows()]).toEqual([true, [ENTRY]]);
  });
  it("has no rows before anything arrived", () => {
    expect(new Board(new Paged(PageState.first(), vi.fn())).hasRows()).toBe(false);
  });
  it("offers the player's own rankings from the latest page", () => {
    expect(boardOf({ entries: [], nextCursor: null, mine: MINE }).own()).toEqual(MINE);
  });
  it("has no own rankings before the first page arrived", () => {
    expect(new Board(new Paged(PageState.first(), vi.fn())).own()).toBeUndefined();
  });
  it("has more only while another page exists", () => {
    const more = boardOf({ entries: [ENTRY], nextCursor: "c1", mine: [] });
    const last = boardOf({ entries: [ENTRY], nextCursor: null, mine: [] });
    expect([more.hasMore(), last.hasMore()]).toEqual([true, false]);
  });
  it("asks for the next page with the cursor it was given", () => {
    const request = vi.fn();
    boardOf({ entries: [ENTRY], nextCursor: "c1", mine: [] }, request).loadNext();
    expect(request).toHaveBeenCalledWith("c1");
  });
});
