import { env } from "cloudflare:test";
import { clearAll, migrate, seedBot, seedPlayer } from "@specs/helpers/platform/ladder-seed";
import { AccountId } from "@src/core/identity/account-id";
import { Access } from "@src/server/app/access/access";
import type { Guard } from "@src/server/app/access/policy";
import { ApplicationAssembly } from "@src/server/app/assembly";
import { Endpoints } from "@src/server/app/endpoints";
import { FailureReporter } from "@src/server/app/failure-reporter";
import { LeaderboardRoutes } from "@src/server/leaderboard/routes";
import { ServerLogger } from "@src/server/logging/logger";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

const PLAYER_HEADER = "x-player";
const PAGE_SIZE = 50;
const session: Guard = {
  principalOf: async (request) => {
    const subject = request.headers.get(PLAYER_HEADER);
    return subject === null ? undefined : AccountId.parse(subject);
  },
};
const routes = new LeaderboardRoutes(
  new Access(session, { principalOf: async () => undefined }),
).routes();
const logger = ServerLogger.writingTo(() => undefined).logger();
const app = new ApplicationAssembly(
  new Endpoints(routes),
  FailureReporter.standard(logger),
).build();

type Page = {
  entries: { displayName: string; handle: string; rating: number }[];
  nextCursor: string | null;
  mine: { displayName: string; rank: number; rating: number }[];
};

async function get(query = "", player?: string) {
  const headers: Record<string, string> = player === undefined ? {} : { [PLAYER_HEADER]: player };
  return app.fetch(new Request(`https://jsarena.test/api/leaderboard${query}`, { headers }), env);
}

async function page(query = "", player?: string) {
  return (await (await get(query, player)).json()) as Page;
}

const seedMany = (count: number) =>
  Promise.all(
    Array.from({ length: count }, (_, index) =>
      seedBot({
        id: `bot-${String(index).padStart(3, "0")}`,
        ownerId: "two",
        rating: 1000 + index,
      }),
    ),
  );

beforeAll(migrate);
beforeEach(async () => {
  await clearAll();
  await seedPlayer("one");
  await seedPlayer("two");
});

describe("leaderboard route", () => {
  it("answers GET with a session and refuses other methods as not-found", async () => {
    const post = await app.fetch(
      new Request("https://jsarena.test/api/leaderboard", { method: "POST" }),
      env,
    );
    expect([(await get("", "one")).status, post.status]).toEqual([200, 404]);
  });
  it("serves an anonymous visitor an empty page without error", async () => {
    const response = await get();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ entries: [], nextCursor: null, mine: [] });
  });

  it("omits a published bot without a verified rating record", async () => {
    await seedBot({ id: "unranked", ownerId: "one", ranked: false });
    expect(await page("", "one")).toEqual({ entries: [], nextCursor: null, mine: [] });
  });

  it("lists only the display name, handle, and rating of each entry", async () => {
    await seedBot({ id: "a", ownerId: "one", name: "Alpha", rating: 1250 });
    const body = await page();
    expect(body.entries).toEqual([{ displayName: "Alpha", handle: "h-one", rating: 1250 }]);
  });

  it("returns at most 50 entries and a cursor for the rest", async () => {
    await seedMany(PAGE_SIZE + 10);
    const first = await page();
    expect(first.entries).toHaveLength(PAGE_SIZE);
    expect(first.nextCursor).toEqual(expect.any(String));
  });

  it("lists every bot exactly once across pages, in rating order", async () => {
    await seedMany(PAGE_SIZE + 10);
    const first = await page();
    const second = await page(`?cursor=${encodeURIComponent(first.nextCursor as string)}`);
    const ratings = [...first.entries, ...second.entries].map((entry) => entry.rating);
    expect(second.entries).toHaveLength(10);
    expect(second.nextCursor).toBeNull();
    expect(ratings).toEqual(Array.from({ length: 60 }, (_, index) => 1059 - index));
  });

  it("returns an empty page past the last entry", async () => {
    await seedBot({ id: "a", ownerId: "one" });
    const first = await page();
    expect(first.nextCursor).toBeNull();
    const past = await page(`?cursor=${encodeURIComponent("1200:1000:a")}`);
    expect(past).toEqual({ entries: [], nextCursor: null, mine: [] });
  });

  it("shows the changed rating and order on the next request", async () => {
    await seedBot({ id: "a", ownerId: "one", rating: 1300 });
    await seedBot({ id: "b", ownerId: "two", rating: 1200 });
    await env.DB.prepare(`UPDATE published_revision SET rating = 1400 WHERE itemId = 'b'`).run();
    expect((await page()).entries.map((entry) => entry.rating)).toEqual([1400, 1300]);
  });

  it("gives an anonymous visitor no own bots", async () => {
    await seedBot({ id: "a", ownerId: "one" });
    expect((await page()).mine).toEqual([]);
  });

  it("gives a signed-in player the rank and rating of each own bot, off the page too", async () => {
    await seedMany(PAGE_SIZE + 10);
    await seedBot({ id: "mine", ownerId: "one", name: "Mine", rating: 900 });
    const body = await page("", "one");
    expect(body.entries.some((entry) => entry.displayName === "Mine")).toBe(false);
    expect(body.mine).toEqual([{ displayName: "Mine", rating: 900, rank: 61 }]);
  });

  it("gives a signed-in player with no ranked bot an empty list", async () => {
    await seedBot({ id: "a", ownerId: "two" });
    expect((await page("", "one")).mine).toEqual([]);
  });

  it.each([
    ["a malformed cursor", "?cursor=nonsense"],
    ["an unknown parameter", "?page=2"],
    ["a repeated parameter", "?cursor=1:1:a&cursor=1:1:b"],
    ["an oversize cursor", `?cursor=${"9".repeat(300)}`],
  ])("refuses %s", async (_name, query) => {
    const response = await get(query);
    expect(response.status).toBe(400);
  });
});
