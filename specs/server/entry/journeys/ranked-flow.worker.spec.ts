import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { wireReplay } from "../../matches/fixtures";
import {
  clearAll,
  count,
  type Player,
  playerWithHandle,
  prepareDatabase,
  publishBody,
  publishedBy,
  send,
} from "../support";

let ada: Player;
let bob: Player;
let mine: string;
let theirs: string;

type Offer = { challengeId: string; seed: number };

const openChallenge = async () =>
  (
    await send({
      method: "POST",
      path: "/api/challenges",
      player: ada,
      body: { ownItemId: mine, opponentItemId: theirs },
    })
  ).body as unknown as Offer;

const submit = (offer: Offer, revisions = { mine: 1, theirs: 1 }) =>
  send({
    method: "POST",
    path: `/api/challenges/${offer.challengeId}/replay`,
    player: ada,
    body: {
      replay: wireReplay(offer.seed),
      challenger: { itemId: mine, revision: revisions.mine },
      opponent: { itemId: theirs, revision: revisions.theirs },
    },
  });

const republish = (player: Player, itemId: string, source: string) =>
  send({ method: "PUT", path: `/api/published/${itemId}`, player, body: publishBody(source) });

async function ratings(itemId: string) {
  const { results } = await env.DB.prepare(
    `SELECT number, rating FROM published_revision WHERE itemId = ? ORDER BY number`,
  )
    .bind(itemId)
    .all<{ number: number; rating: number }>();
  return results.map((row) => row.rating);
}

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  ada = await playerWithHandle("ranked-ada", "ada");
  bob = await playerWithHandle("ranked-bob", "bob");
  mine = await publishedBy(ada, "return 'mine';");
  theirs = await publishedBy(bob, "return 'theirs';");
});

describe("republishing between a challenge and its replay", () => {
  it("rejects the replay as revision.superseded and changes no rating", async () => {
    const offer = await openChallenge();
    await republish(bob, theirs, "return 'theirs, again';");
    const reply = await submit(offer);
    expect([reply.status, reply.body]).toEqual([409, { error: { code: "revision.superseded" } }]);
    expect(await count("ranked_match")).toBe(0);
    expect([await ratings(mine), await ratings(theirs)]).toEqual([[1200], [1200, 1200]]);
  });

  it("rejects the replay when the challenger republished instead", async () => {
    const offer = await openChallenge();
    await republish(ada, mine, "return 'mine, again';");
    const reply = await submit(offer);
    expect(reply.body).toEqual({ error: { code: "revision.superseded" } });
  });
});

describe("Rating isolation across revisions", () => {
  it("moves only the two pinned revisions and starts a new revision at 1200", async () => {
    await submit(await openChallenge());
    expect([await ratings(mine), await ratings(theirs)]).toEqual([[1216], [1184]]);
    await republish(ada, mine, "return 'mine, again';");
    expect([await ratings(mine), await ratings(theirs)]).toEqual([[1216, 1200], [1184]]);
  });

  it("keeps the older revision's final rating and leaves it off the ladder", async () => {
    await submit(await openChallenge());
    await republish(ada, mine, "return 'mine, again';");
    const board = await send({ path: "/api/leaderboard", player: ada });
    const entries = board.body.entries as { rating: number }[];
    const own = board.body.mine as { rating: number; rank: number }[];
    expect([entries.map((entry) => entry.rating), own.map((bot) => bot.rating)]).toEqual([
      [1200, 1184],
      [1200],
    ]);
    expect(await ratings(mine)).toEqual([1216, 1200]);
  });

  it("rejects a challenge that names an item whose latest revision is not on the ladder", async () => {
    await send({ method: "DELETE", path: `/api/published/${theirs}`, player: bob });
    const reply = await send({
      method: "POST",
      path: "/api/challenges",
      player: ada,
      body: { ownItemId: mine, opponentItemId: theirs },
    });
    expect(reply.status).toBeGreaterThanOrEqual(400);
    expect(await count("challenge")).toBe(0);
  });
});
