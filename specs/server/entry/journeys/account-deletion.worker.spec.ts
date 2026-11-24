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

let ada: Player;
let bob: Player;
let adaItem: string;

const TABLES_OF_ADA = ["published_item", "published_revision", "source_claim", "source_owner"];

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  ada = await playerWithHandle("delete-ada", "ada");
  bob = await playerWithHandle("delete-bob", "bob");
  adaItem = await publishedBy(ada, "return 'ada one';");
  await send({
    method: "PUT",
    path: `/api/published/${adaItem}`,
    player: ada,
    body: publishBody("return 'ada two';"),
  });
  await publishedBy(bob, "return 'bob';");
  await send({ method: "DELETE", path: "/api/me", player: ada });
});

describe("deleting an account through the Worker", () => {
  it("removes every item, every revision, and every source claim of the account", async () => {
    const totals = await Promise.all(TABLES_OF_ADA.map((table) => count(table)));
    expect(totals).toEqual([1, 1, 1, 1]);
  });

  it("leaves the item unreachable by page, gallery, and leaderboard", async () => {
    const page = await send({ path: `/api/published/${adaItem}` });
    const gallery = await send({ path: "/api/gallery" });
    const board = await send({ path: "/api/leaderboard" });
    expect(page.status).toBe(404);
    expect((gallery.body.items as unknown[]).length).toBe(1);
    expect((board.body.entries as unknown[]).length).toBe(0);
  });

  it("ends the session so the account can no longer be read", async () => {
    const reply = await send({ path: "/api/me", player: ada });
    expect([reply.status, reply.body]).toEqual([401, { error: { code: "auth.required" } }]);
  });

  it("keeps the other account and its bot", async () => {
    const reply = await send({ path: "/api/me/published", player: bob });
    expect(reply.status).toBe(200);
    expect((reply.body.items as unknown[]).length).toBe(1);
  });

  it("frees the code for another account", async () => {
    const reply = await send({
      method: "POST",
      path: "/api/published",
      player: bob,
      body: publishBody("return 'ada one';", { displayName: "Recovered Bot" }),
    });
    expect(reply.status).toBe(200);
  });
});
