import { env } from "cloudflare:test";
import {
  ladderBots,
  clearAll as ladderClear,
  seedPlayer as ladderPlayer,
  migrate,
  seedBot,
  seedLadder,
} from "@specs/helpers/platform/ladder-seed";
import { AccountId } from "@src/core/identity/account-id";
import { LadderStandings } from "@src/server/ladder/standings";
import { drizzle } from "drizzle-orm/d1";
import fc from "fast-check";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { clearAll, NOW, prepareDatabase, seedItem, seedPlayer } from "../gallery/support";

const ladder = () => new LadderStandings(drizzle(env.DB));

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  await seedPlayer("ada");
  await seedPlayer("bob");
});

describe("LadderStandings.ranksOf", () => {
  beforeAll(prepareDatabase);
  beforeEach(async () => {
    await clearAll();
    await seedPlayer("ada");
    await seedPlayer("bob");
  });
  it("ranks an account's items across the whole ladder in one query", async () => {
    await seedItem({ id: "top", ownerId: "bob", rating: 1500, verified: true });
    await seedItem({ id: "mid", ownerId: "ada", rating: 1300, verified: true });
    await seedItem({ id: "low", ownerId: "ada", rating: 1100, verified: true });
    const ranks = await ladder().ranksOf(AccountId.parse("ada"));
    expect([ranks.of("mid"), ranks.of("low"), ranks.of("top")]).toEqual([2, 3, null]);
  });

  it("breaks rating ties by first-published time then item id", async () => {
    await seedItem({ id: "z-early", ownerId: "bob", rating: 1200, createdAt: NOW, verified: true });
    await seedItem({
      id: "b-late",
      ownerId: "ada",
      rating: 1200,
      createdAt: NOW + 1,
      verified: true,
    });
    await seedItem({
      id: "a-late",
      ownerId: "ada",
      rating: 1200,
      createdAt: NOW + 1,
      verified: true,
    });
    const ranks = await ladder().ranksOf(AccountId.parse("ada"));
    expect([ranks.of("a-late"), ranks.of("b-late")]).toEqual([2, 3]);
  });

  it("leaves items that are not members without a rank", async () => {
    await seedItem({ id: "hidden", ownerId: "ada", moderation: "hidden" });
    expect((await ladder().ranksOf(AccountId.parse("ada"))).of("hidden")).toBeNull();
  });
});

describe("LadderStandings.standingsOf", () => {
  beforeAll(migrate);
  beforeEach(async () => {
    await ladderClear();
    await ladderPlayer("one");
    await ladderPlayer("two");
  });
  it("is empty for an owner with no bot on the ladder", async () => {
    await seedBot({ id: "a", ownerId: "two" });
    expect(await ladder().standingsOf(AccountId.parse("one"))).toEqual([]);
  });

  it("ranks each bot as one plus the bots ordered ahead of it, wherever it sits", async () => {
    await seedBot({ id: "a", ownerId: "two", rating: 1500 });
    await seedBot({ id: "b", ownerId: "one", rating: 1300, name: "Mine" });
    await seedBot({ id: "c", ownerId: "two", rating: 1300, createdAt: 2_000 });
    await seedBot({ id: "d", ownerId: "one", rating: 1100, name: "Low" });
    expect(await ladder().standingsOf(AccountId.parse("one"))).toEqual([
      { displayName: "Mine", rating: 1300, rank: 2 },
      { displayName: "Low", rating: 1100, rank: 4 },
    ]);
  });

  it("omits items that are not on the ladder", async () => {
    await seedBot({ id: "a", ownerId: "one", moderation: "hidden" });
    await seedBot({ id: "b", ownerId: "one", lifecycle: "unpublished" });
    expect(await ladder().standingsOf(AccountId.parse("one"))).toEqual([]);
  });
});

describe("LadderStandings properties", () => {
  it("ranks each bot of an owner at its place in the full listing, on or off the first page", async () => {
    await fc.assert(
      fc.asyncProperty(ladderBots, async (bots) => {
        await seedLadder(bots);
        const listed = bots
          .filter((bot) => bot.state === "listed")
          .sort((first, second) => {
            if (second.rating !== first.rating) {
              return second.rating - first.rating;
            }
            if (first.createdAt !== second.createdAt) {
              return first.createdAt - second.createdAt;
            }
            return first.id < second.id ? -1 : 1;
          });
        const standings = await ladder().standingsOf(AccountId.parse("one"));
        const mine = listed.filter((bot) => bot.ownerId === "one");
        expect(standings).toHaveLength(mine.length);
        expect(standings.map((row) => row.rank)).toStrictEqual(
          mine.map((bot) => listed.indexOf(bot) + 1),
        );
      }),
      { numRuns: 100 },
    );
  });
});
