import { beforeAll, beforeEach, describe, expect, it } from "vitest";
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

const SOURCE = "return { type: 'wait' };";
const publish = (player: Player, source = SOURCE) =>
  send({ method: "POST", path: "/api/published", player, body: publishBody(source) });
const republish = (player: Player, itemId: string, source: string) =>
  send({ method: "PUT", path: `/api/published/${itemId}`, player, body: publishBody(source) });

let ada: Player;
let bob: Player;

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  ada = await playerWithHandle("race-ada", "ada");
  bob = await playerWithHandle("race-bob", "bob");
});

describe("publishing the same code", () => {
  it("lets exactly one of two owners win a concurrent publish of one hash", async () => {
    const replies = await Promise.all([publish(ada), publish(bob)]);
    expect(replies.map((reply) => reply.status).sort()).toEqual([200, 409]);
    const loser = replies.find((reply) => reply.status === 409);
    expect(loser?.body).toEqual({ error: { code: "publish.duplicate" } });
    expect([await count("published_item"), await count("published_revision")]).toEqual([1, 1]);
  });

  it("lets one owner publish one hash on two items", async () => {
    const second = publishBody(SOURCE, { displayName: "Second Spec Bot" });
    const replies = [
      await publish(ada),
      await send({ method: "POST", path: "/api/published", player: ada, body: second }),
    ];
    expect(replies.map((reply) => reply.status)).toEqual([200, 200]);
    expect(
      await count("published_item", "ownerId = (SELECT userId FROM player WHERE handle = 'ada')"),
    ).toBe(2);
  });

  it("creates one revision when the same republish is sent twice at once", async () => {
    const itemId = await publishedBy(ada, SOURCE);
    const next = "return { type: 'move' };";
    const replies = await Promise.all([republish(ada, itemId, next), republish(ada, itemId, next)]);
    expect(replies.map((reply) => reply.status).sort()).toEqual([200, 409]);
    expect(await count("published_revision", "itemId = ?", itemId)).toBe(2);
  });
});
