import { render, unmountAll } from "@specs/helpers/ui/render";
import type { LeaderboardPage } from "@src/app/api/endpoints/listings";
import { ApiFailure } from "@src/app/api/failure";
import { Delivered, Refused } from "@src/app/api/outcome";
import { PageState } from "@src/app/remote/page/page-state";
import { Paged } from "@src/app/remote/page/paged";
import { Board } from "@src/features/leaderboard/board";
import { Standings } from "@src/features/leaderboard/standings";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);
const ENTRY = { displayName: "Gloom", handle: "ada", rating: 1210 };
const read = (raw: LeaderboardPage) => ({
  raw,
  items: raw.entries,
  next: raw.nextCursor ?? undefined,
});
const arrived = (entries: LeaderboardPage["entries"], nextCursor: string | null = null) =>
  PageState.first<LeaderboardPage, LeaderboardPage["entries"][number]>().settled(
    new Delivered({ entries, nextCursor, mine: [] }),
    undefined,
    read,
  );
const board = (
  state: PageState<LeaderboardPage, LeaderboardPage["entries"][number]>,
  loadNext = vi.fn(),
) => new Board(new Paged(state, loadNext));
describe("Standings", () => {
  it("says it is loading while a request is out", async () => {
    await render(<Standings board={board(PageState.first())} />);
    await expect.element(page.getByRole("status")).toHaveTextContent("Loading the leaderboard…");
  });
  it("says so when nothing is ranked", async () => {
    await render(<Standings board={board(arrived([]))} />);
    await expect
      .element(
        page.getByRole("heading", {
          name: "Verified rankings will appear when authoritative matches are available.",
        }),
      )
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "Explore unranked bots" }))
      .toHaveAttribute("href", "/gallery");
    await expect
      .element(page.getByRole("group", { name: "Unavailable ranking columns" }))
      .toHaveTextContent("RankBotOwnerRating");
  });
  it("offers more only while another page exists", async () => {
    const loadNext = vi.fn();
    await render(<Standings board={board(arrived([ENTRY], "c1"), loadNext)} />);
    await userEvent.click(page.getByRole("button", { name: "Show more" }));
    expect(loadNext).toHaveBeenCalledOnce();
  });
  it("keeps the table and offers another try when a request failed", async () => {
    const failure = ApiFailure.of("db.failed");
    await render(
      <Standings board={board(arrived([ENTRY], "c1").settled(new Refused(failure), "c1", read))} />,
    );
    await expect.element(page.getByRole("cell", { name: "Gloom" })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Try again" })).toBeVisible();
  });
});
