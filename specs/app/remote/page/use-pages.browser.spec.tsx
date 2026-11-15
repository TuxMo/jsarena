import { render, unmountAll } from "@specs/helpers/ui/render";
import { Anonymous } from "@src/app/account/session/state";
import { ApiClient, type SessionState } from "@src/app/api/client";
import { LeaderboardListing, type LeaderboardPage } from "@src/app/api/endpoints/listings";
import type { Fetcher } from "@src/app/api/transport";
import { usePages } from "@src/app/remote/page/use-pages";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);
const signedOut: SessionState = new Anonymous();
const firstPage = {
  entries: [{ displayName: "Gloom", handle: "ada", rating: 1210 }],
  nextCursor: "c1",
  mine: [],
};
const lastPage = {
  entries: [{ displayName: "Fang", handle: "grace", rating: 1190 }],
  nextCursor: null,
  mine: [],
};
const json = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));
const failure = () => json(500, { error: { code: "db.failed" } });
const readBoard = (raw: LeaderboardPage) => ({
  raw,
  items: raw.entries,
  next: raw.nextCursor ?? undefined,
});
const BOARD = {
  endpointAt: (cursor: string | undefined) => LeaderboardListing.API.page(cursor),
  read: readBoard,
};
function Probe({ client }: { readonly client: ApiClient }) {
  const board = usePages(client, BOARD);
  const status = board.remote().show({
    loading: () => "loading",
    failed: () => "failed",
    ready: () => "ready",
  });
  return (
    <div>
      <p>status {status}</p>
      <p>
        names{" "}
        {board
          .items()
          .map((entry) => entry.displayName)
          .join(",")}
      </p>
      <p>more {String(board.hasMore())}</p>
      <button type="button" onClick={() => board.loadNext()}>
        next
      </button>
    </div>
  );
}
function clientAnswering(...replies: (() => Promise<Response>)[]) {
  const queue = [...replies];
  const fetcher = vi.fn<Fetcher>(() => (queue.shift() as () => Promise<Response>)());
  return { client: new ApiClient(signedOut, fetcher), fetcher };
}
describe("usePages", () => {
  it("loads the first page when it starts", async () => {
    const { client, fetcher } = clientAnswering(() => json(200, firstPage));
    await render(<Probe client={client} />);
    await expect.element(page.getByText("names Gloom")).toBeVisible();
    await expect.element(page.getByText("status ready")).toBeVisible();
    expect(fetcher.mock.calls[0]?.[0]).toBe("/api/leaderboard");
  });
  it("appends the next page when asked with the next cursor", async () => {
    const { client, fetcher } = clientAnswering(
      () => json(200, firstPage),
      () => json(200, lastPage),
    );
    await render(<Probe client={client} />);
    await expect.element(page.getByText("more true")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "next" }));
    await expect.element(page.getByText("names Gloom,Fang")).toBeVisible();
    await expect.element(page.getByText("more false")).toBeVisible();
    expect(fetcher.mock.calls[1]?.[0]).toBe("/api/leaderboard?cursor=c1");
  });
  it("keeps earlier entries and the same cursor when a request fails", async () => {
    const { client } = clientAnswering(
      () => json(200, firstPage),
      failure,
      () => json(200, lastPage),
    );
    await render(<Probe client={client} />);
    await expect.element(page.getByText("more true")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "next" }));
    await expect.element(page.getByText("status failed")).toBeVisible();
    await expect.element(page.getByText("names Gloom", { exact: true })).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "next" }));
    await expect.element(page.getByText("names Gloom,Fang")).toBeVisible();
  });
});
