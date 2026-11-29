import { render, unmountAll } from "@specs/helpers/ui/render";
import { Anonymous, SignedIn } from "@src/app/account/session/state";
import { ApiClient, type SessionState } from "@src/app/api/client";
import type { Fetcher } from "@src/app/api/transport";
import { AccountId } from "@src/core/identity/account-id";
import { LeaderboardPage } from "@src/features/leaderboard/leaderboard-page";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const entry = (displayName: string, rating: number) => ({ displayName, handle: "ada", rating });
const firstPage = { entries: [entry("Gloom", 1210)], nextCursor: "c1", mine: [] };
const lastPage = { entries: [entry("Fang", 1190)], nextCursor: null, mine: [] };

const json = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));
const failure = () => json(500, { error: { code: "db.failed" } });

function clientAnswering(signedIn: boolean, ...replies: (() => Promise<Response>)[]) {
  const queue = [...replies];
  const session: SessionState = signedIn
    ? SignedIn.entering(AccountId.parse("u1"))
    : new Anonymous();
  const fetcher = vi.fn<Fetcher>(() => (queue.shift() as () => Promise<Response>)());
  return new ApiClient(session, fetcher);
}

async function showPage(signedIn: boolean, ...replies: (() => Promise<Response>)[]) {
  const client = clientAnswering(signedIn, ...replies);
  await render(<LeaderboardPage client={client} signedIn={signedIn} />);
}

describe("LeaderboardPage", () => {
  it("shows the public leaderboard to a visitor who is not signed in", async () => {
    await showPage(false, () => json(200, firstPage));

    await expect
      .element(page.getByRole("heading", { level: 1, name: "Arena Leaderboard" }))
      .toBeVisible();
    await expect.element(page.getByRole("cell", { name: "Gloom" })).toBeVisible();
    expect(document.querySelectorAll(".ranking-bot .monster-portrait")).toHaveLength(1);
    expect(page.getByRole("heading", { name: "Your ranked bots" }).elements()).toHaveLength(0);
  });

  it("says that it is loading before the first page arrives", async () => {
    await showPage(false, () => new Promise<Response>(() => undefined));

    await expect.element(page.getByRole("status")).toHaveTextContent("Loading the leaderboard…");
  });

  it("says so when no bots are ranked yet", async () => {
    await showPage(false, () => json(200, { entries: [], nextCursor: null, mine: [] }));

    await expect
      .element(page.getByRole("link", { name: "Explore unranked bots" }))
      .toHaveAttribute("href", "/gallery");
  });

  it("shows the rank and rating of the player's own bots even when off the page", async () => {
    const mine = [{ displayName: "Deep Gloom", rating: 1100, rank: 120 }];
    await showPage(true, () => json(200, { ...firstPage, mine }));

    await userEvent.click(page.getByRole("tab", { name: "My monsters" }));
    await expect.element(page.getByText("Deep Gloom: rank 120, rating 1100")).toBeVisible();
    expect(page.getByRole("cell", { name: "Deep Gloom" }).elements()).toHaveLength(0);
  });

  it("tells a signed-in player with no ladder bots that they have none", async () => {
    await showPage(true, () => json(200, firstPage));

    await userEvent.click(page.getByRole("tab", { name: "My monsters" }));
    await expect.element(page.getByText(/You have no ranked bots yet/)).toBeVisible();
  });

  it("shows a truthful empty weekly mode without reclassifying submitted matches", async () => {
    await showPage(false, () => json(200, firstPage));
    await userEvent.click(page.getByRole("tab", { name: "This week" }));
    await expect
      .element(page.getByText("No verified rating changes were recorded in the last seven days."))
      .toBeVisible();
    expect(page.getByRole("cell", { name: "Gloom" }).elements()).toHaveLength(0);
  });

  it("explains that My monsters needs an account", async () => {
    await showPage(false, () => json(200, firstPage));
    await userEvent.click(page.getByRole("tab", { name: "My monsters" }));
    await expect.element(page.getByText("Sign in to see your ranked monsters.")).toBeVisible();
  });

  it("does not show the own-bots message before the page has loaded", async () => {
    await showPage(true, () => new Promise<Response>(() => undefined));

    await userEvent.click(page.getByRole("tab", { name: "My monsters" }));
    await expect.element(page.getByRole("status")).toHaveTextContent("Loading the leaderboard…");
    expect(page.getByText(/You have no ranked bots yet/).elements()).toHaveLength(0);
  });

  it("shows an error with a retry control when the first request fails", async () => {
    await showPage(false, failure, () => json(200, firstPage));
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("The leaderboard could not be loaded.");

    await userEvent.click(page.getByRole("button", { name: "Try again" }));

    await expect.element(page.getByRole("cell", { name: "Gloom" })).toBeVisible();
    expect(page.getByRole("alert").elements()).toHaveLength(0);
  });

  it("keeps earlier entries when a later page fails, then recovers on retry", async () => {
    await showPage(
      false,
      () => json(200, firstPage),
      failure,
      () => json(200, lastPage),
    );
    await userEvent.click(page.getByRole("button", { name: "Show more" }));
    await expect.element(page.getByRole("alert")).toBeVisible();
    await expect.element(page.getByRole("cell", { name: "Gloom" })).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "Try again" }));

    await expect.element(page.getByRole("cell", { name: "Fang" })).toBeVisible();
    expect(page.getByRole("alert").elements()).toHaveLength(0);
  });

  it("offers more entries only while another page exists", async () => {
    await showPage(
      false,
      () => json(200, firstPage),
      () => json(200, lastPage),
    );
    await userEvent.click(page.getByRole("button", { name: "Show more" }));

    await expect.element(page.getByRole("cell", { name: "Fang" })).toBeVisible();
    expect(page.getByRole("button", { name: "Show more" }).elements()).toHaveLength(0);
  });
});
