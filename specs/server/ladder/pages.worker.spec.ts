import { env } from "cloudflare:test";
import {
  clearAll,
  ladderBots,
  migrate,
  seedBot,
  seedLadder,
  seedPlayer,
  setCurrentRevision,
} from "@specs/helpers/platform/ladder-seed";
import { LadderPages } from "@src/server/ladder/pages";
import { drizzle } from "drizzle-orm/d1";
import fc from "fast-check";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

const ladder = () => new LadderPages(drizzle(env.DB));
const ids = (rows: readonly { itemId: string }[]) => rows.map((row) => row.itemId);

beforeAll(migrate);
beforeEach(async () => {
  await clearAll();
  await seedPlayer("one");
  await seedPlayer("two");
});

describe("ladder page", () => {
  it("is empty when nothing is published", async () => {
    expect(await ladder().page(undefined, 50)).toEqual([]);
  });

  it("excludes a public bot without a verified rating record", async () => {
    await seedBot({ id: "unranked", ownerId: "one", ranked: false });
    expect(await ladder().page(undefined, 50)).toEqual([]);
  });

  it("returns the display name, handle, rating, and first-published time", async () => {
    await seedBot({ id: "a", ownerId: "one", name: "Alpha", rating: 1300, createdAt: 5 });
    expect(await ladder().page(undefined, 50)).toEqual([
      { itemId: "a", displayName: "Alpha", handle: "h-one", rating: 1300, firstPublishedAt: 5 },
    ]);
  });

  it("orders by rating descending, then first-published ascending, then item id ascending", async () => {
    await seedBot({ id: "d", ownerId: "one", rating: 1100 });
    await seedBot({ id: "c", ownerId: "one", rating: 1200, createdAt: 20 });
    await seedBot({ id: "b2", ownerId: "two", rating: 1200, createdAt: 10 });
    await seedBot({ id: "b1", ownerId: "two", rating: 1200, createdAt: 10 });
    await seedBot({ id: "a", ownerId: "one", rating: 1400 });
    expect(ids(await ladder().page(undefined, 50))).toEqual(["a", "b1", "b2", "c", "d"]);
  });

  it("limits the page to the requested size", async () => {
    await seedBot({ id: "a", ownerId: "one", rating: 1300 });
    await seedBot({ id: "b", ownerId: "one", rating: 1200 });
    expect(ids(await ladder().page(undefined, 1))).toEqual(["a"]);
  });

  it("continues strictly after a position, across ties", async () => {
    await seedBot({ id: "a", ownerId: "one", rating: 1300 });
    await seedBot({ id: "b", ownerId: "one", rating: 1200, createdAt: 1 });
    await seedBot({ id: "c", ownerId: "one", rating: 1200, createdAt: 1 });
    await seedBot({ id: "d", ownerId: "one", rating: 1200, createdAt: 2 });
    const after = { rating: 1200, firstPublishedAt: 1, itemId: "b" };
    expect(ids(await ladder().page(after, 50))).toEqual(["c", "d"]);
  });

  it("is empty after the last position", async () => {
    await seedBot({ id: "a", ownerId: "one", rating: 1300 });
    const after = { rating: 1300, firstPublishedAt: 1_000, itemId: "a" };
    expect(await ladder().page(after, 50)).toEqual([]);
  });

  it.each([
    ["unpublished", { lifecycle: "unpublished" }],
    ["hidden", { moderation: "hidden" }],
    ["taken down", { moderation: "taken_down" }],
    ["private", { visibility: "private" }],
  ])("excludes a %s item", async (_name, state) => {
    await seedBot({ id: "gone", ownerId: "one", ...state });
    await seedBot({ id: "kept", ownerId: "two" });
    expect(ids(await ladder().page(undefined, 50))).toEqual(["kept"]);
  });

  it("excludes the items of a banned owner", async () => {
    await seedPlayer("banned", "banned");
    await seedBot({ id: "gone", ownerId: "banned" });
    await seedBot({ id: "kept", ownerId: "one" });
    expect(ids(await ladder().page(undefined, 50))).toEqual(["kept"]);
  });

  it("excludes the items of a deleted account", async () => {
    await seedBot({ id: "gone", ownerId: "one" });
    await env.DB.prepare(`DELETE FROM "user" WHERE id = 'one'`).run();
    expect(await ladder().page(undefined, 50)).toEqual([]);
  });

  it("lists only the latest revision, at its own rating", async () => {
    await seedBot({ id: "a", ownerId: "one", revisionRatings: [1500, 1200] });
    const rows = await ladder().page(undefined, 50);
    expect(rows.map((row) => row.rating)).toEqual([1200]);
  });

  it("removes a bot when its new current revision has no verified record", async () => {
    await seedBot({ id: "a", ownerId: "one", revisionRatings: [1500, 1200], currentRevision: 1 });
    await setCurrentRevision("a", 2);
    expect(await ladder().page(undefined, 50)).toEqual([]);
  });
});

type Position = { rating: number; firstPublishedAt: number; itemId: string };

const key = (position: Position) => [-position.rating, position.firstPublishedAt, position.itemId];

const isAhead = (first: Position, second: Position) => {
  const [a, b] = [key(first), key(second)];
  const index = a.findIndex((part, at) => part !== b[at]);
  return index >= 0 && (a[index] as number | string) < (b[index] as number | string);
};

describe("ladder page properties", () => {
  it("lists exactly the listed items, each ahead of the next", async () => {
    await fc.assert(
      fc.asyncProperty(ladderBots, async (bots) => {
        await seedLadder(bots);
        const rows = await ladder().page(undefined, 50);
        const listed = bots.filter((bot) => bot.state === "listed").map((bot) => bot.id);
        expect(ids(rows).sort()).toEqual(listed.sort());
        expect(rows.slice(1).map((row, at) => isAhead(rows[at] as Position, row))).toStrictEqual(
          rows.slice(1).map(() => true),
        );
      }),
      { numRuns: 100 },
    );
  });
});
