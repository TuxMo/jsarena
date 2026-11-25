import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { APPEARANCE, clearAll, NOW, prepareDatabase, seedItem, seedPlayer, send } from "./support";

type Entry = Record<string, unknown> & { id: string };
type Page = { items: Entry[]; nextCursor: string | null };

const gallery = async (query = "") =>
  (await send({ path: `/api/gallery${query}` })).body as unknown as Page;
const botPage = (id: string, player?: string) => send({ path: `/api/published/${id}`, player });

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  await seedPlayer("ada");
  await seedPlayer("bob");
});

describe("gallery", () => {
  const selected = (overrides: Record<string, string> = {}) => {
    const query = new URLSearchParams({
      search: "",
      silhouette: "all",
      ranking: "all",
      sort: "newest",
      ...overrides,
    });
    return gallery(`?${query.toString()}`);
  };
  it("answers an empty page without an error", async () => {
    expect(await gallery()).toEqual({ items: [], nextCursor: null });
  });

  it("lists a public live item with handle, name, appearance, and first-published time", async () => {
    await seedItem({ id: "item-a", ownerId: "ada", createdAt: NOW + 5, rating: 1250 });
    const page = await gallery();
    expect(page.items).toEqual([
      {
        id: "item-a",
        displayName: "Bot item-a",
        description: "",
        ownerHandle: "ada",
        appearance: APPEARANCE,
        firstPublishedAt: NOW + 5,
        revision: 1,
        rating: 1250,
        ranked: false,
        verifiedMatches: 0,
        verifiedWins: 0,
        forkedFrom: null,
      },
    ]);
    expect(page.items[0]).not.toHaveProperty("source");
  });

  it("reports competitive facts only from verified records", async () => {
    await seedItem({ id: "ranked", ownerId: "ada", verified: true });
    await seedItem({ id: "unranked", ownerId: "bob" });
    const items = (await gallery()).items;
    expect(items.find((entry) => entry.id === "ranked")).toMatchObject({
      ranked: true,
      verifiedMatches: 1,
      verifiedWins: 1,
    });
    expect(items.find((entry) => entry.id === "unranked")).toMatchObject({
      ranked: false,
      verifiedMatches: 0,
      verifiedWins: 0,
    });
  });

  it("omits private, unpublished, hidden, taken-down, and banned-owner items", async () => {
    await seedPlayer("banned", "banned", "banned");
    await seedItem({ id: "shown", ownerId: "ada" });
    await seedItem({ id: "private", ownerId: "ada", visibility: "private" });
    await seedItem({ id: "gone", ownerId: "ada", lifecycle: "unpublished" });
    await seedItem({ id: "hidden", ownerId: "ada", moderation: "hidden" });
    await seedItem({ id: "down", ownerId: "ada", moderation: "taken_down" });
    await seedItem({ id: "barred", ownerId: "banned" });
    const page = await gallery();
    expect(page.items.map((entry) => entry.id)).toEqual(["shown"]);
  });

  it("orders newest first and breaks ties by item id", async () => {
    await seedItem({ id: "b", ownerId: "ada", createdAt: NOW });
    await seedItem({ id: "a", ownerId: "ada", createdAt: NOW });
    await seedItem({ id: "c", ownerId: "ada", createdAt: NOW + 10 });
    const page = await gallery();
    expect(page.items.map((entry) => entry.id)).toEqual(["c", "a", "b"]);
  });

  it("searches names, owner handles, and descriptions without case sensitivity", async () => {
    await seedItem({ id: "name", ownerId: "ada", displayName: "Lantern Guard" });
    await seedItem({ id: "owner", ownerId: "bob" });
    await seedItem({ id: "description", ownerId: "ada", description: "Watches the crypt" });
    expect((await selected({ search: "LANTERN" })).items.map((entry) => entry.id)).toEqual([
      "name",
    ]);
    expect((await selected({ search: "bob" })).items.map((entry) => entry.id)).toEqual(["owner"]);
    expect((await selected({ search: "crypt" })).items.map((entry) => entry.id)).toEqual([
      "description",
    ]);
  });

  it("filters by procedural silhouette and verified competitive state", async () => {
    await seedItem({ id: "blob-ranked", ownerId: "ada", silhouette: "blob", verified: true });
    await seedItem({ id: "ghost-unranked", ownerId: "bob", silhouette: "ghost" });
    expect((await selected({ silhouette: "blob" })).items.map((entry) => entry.id)).toEqual([
      "blob-ranked",
    ]);
    expect((await selected({ ranking: "unranked" })).items.map((entry) => entry.id)).toEqual([
      "ghost-unranked",
    ]);
    expect((await selected({ ranking: "ranked" })).items.map((entry) => entry.id)).toEqual([
      "blob-ranked",
    ]);
  });

  it("sorts by rating and by truthful verified activity", async () => {
    await seedItem({ id: "low-ranked", ownerId: "ada", rating: 1100, verified: true });
    await seedItem({ id: "high-unranked", ownerId: "bob", rating: 1400 });
    expect((await selected({ sort: "rating" })).items.map((entry) => entry.id)).toEqual([
      "high-unranked",
      "low-ranked",
    ]);
    expect((await selected({ sort: "wins" })).items.map((entry) => entry.id)).toEqual([
      "low-ranked",
      "high-unranked",
    ]);
    expect((await selected({ sort: "played" })).items.map((entry) => entry.id)).toEqual([
      "low-ranked",
      "high-unranked",
    ]);
  });

  it("paginates a non-newest sort without duplicates", async () => {
    const ids = Array.from({ length: 101 }, (_unused, index) => `rated-${index}`);
    for (const [index, id] of ids.entries()) {
      await seedItem({ id, ownerId: "ada", rating: 1000 + index });
    }
    const first = await selected({ sort: "rating" });
    const cursor = first.nextCursor ?? "";
    const second = await gallery(
      `?search=&silhouette=all&ranking=all&sort=rating&cursor=${cursor}`,
    );
    const seen = [...first.items, ...second.items].map((entry) => entry.id);
    expect([first.items.length, second.items.length, new Set(seen).size]).toEqual([50, 50, 100]);
    expect(second.nextCursor).toBe("o100");
    const itemCursor = await gallery(
      `?search=&silhouette=all&ranking=all&sort=rating&cursor=${NOW}.rated-0`,
    );
    expect(itemCursor.nextCursor).toBe("o50");
  });

  it("does not apply a newest-position cursor to another sort", async () => {
    await seedItem({ id: "a", ownerId: "ada", rating: 1000, createdAt: NOW });
    await seedItem({ id: "b", ownerId: "bob", rating: 1400, createdAt: NOW + 1 });
    const query = `?search=&silhouette=all&ranking=all&sort=rating&cursor=${NOW}.a`;
    expect((await gallery(query)).items.map((entry) => entry.id)).toEqual(["b", "a"]);
  });

  it("partitions fifty-one items into pages of at most fifty with a keyset cursor", async () => {
    const ids = Array.from(
      { length: 51 },
      (_unused, index) => `item-${String(index).padStart(2, "0")}`,
    );
    for (const id of ids) {
      await seedItem({ id, ownerId: "ada", createdAt: NOW + ids.indexOf(id) });
    }
    const first = await gallery();
    const second = await gallery(`?cursor=${first.nextCursor}`);
    expect(first.items).toHaveLength(50);
    expect(second.items).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
    const seen = [...first.items, ...second.items].map((entry) => entry.id);
    expect(new Set(seen).size).toBe(51);
    expect(seen[0]).toBe("item-50");
  });

  it("continues across a tie on first-published time", async () => {
    for (const id of ["a", "b", "c"]) {
      await seedItem({ id, ownerId: "ada", createdAt: NOW });
    }
    const cursor = `${NOW}.a`;
    const page = await gallery(`?cursor=${cursor}`);
    expect(page.items.map((entry) => entry.id)).toEqual(["b", "c"]);
  });

  it.each([
    "?cursor=nope",
    "?cursor=1.",
    "?other=1",
    "?cursor=1.a&cursor=1.b",
    `?cursor=${"9".repeat(17)}.a`,
  ])("rejects the query %s", async (query) => {
    const response = await send({ path: `/api/gallery${query}` });
    expect(response).toEqual({ status: 400, body: { error: { code: "shape.invalid" } } });
  });

  it("shows a forked-from link naming the source owner while the source is available", async () => {
    await seedItem({ id: "origin", ownerId: "bob" });
    await seedItem({ id: "copy", ownerId: "ada", fork: { itemId: "origin", revision: 1 } });
    const copy = (await gallery()).items.find((entry) => entry.id === "copy");
    expect(copy?.forkedFrom).toEqual({ link: { itemId: "origin", handle: "bob" } });
  });

  it("shows the unavailable text, with no link or handle, once the source is gone", async () => {
    await seedItem({ id: "origin", ownerId: "bob", lifecycle: "unpublished" });
    await seedItem({ id: "copy", ownerId: "ada", fork: { itemId: "origin", revision: 1 } });
    const copy = (await gallery()).items.find((entry) => entry.id === "copy");
    expect(copy?.forkedFrom).toEqual({ unavailable: true });
  });

  it("shows the unavailable text when the source was deleted", async () => {
    await seedItem({ id: "origin", ownerId: "bob" });
    await seedItem({ id: "copy", ownerId: "ada", fork: { itemId: "origin", revision: 1 } });
    await env.DB.prepare(`DELETE FROM published_item WHERE id = 'origin'`).run();
    const copy = (await gallery()).items.find((entry) => entry.id === "copy");
    expect(copy?.forkedFrom).toEqual({ unavailable: true });
  });
});

describe("bot page", () => {
  it("returns the public item with its source to an anonymous visitor", async () => {
    await seedItem({ id: "item-a", ownerId: "ada", source: "return 1;" });
    const response = await botPage("item-a");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: "item-a",
      displayName: "Bot item-a",
      description: "",
      ownerHandle: "ada",
      appearance: APPEARANCE,
      firstPublishedAt: NOW,
      revision: 1,
      rating: 1200,
      ranked: false,
      verifiedMatches: 0,
      verifiedWins: 0,
      forkedFrom: null,
      language: "javascript",
      ownedByRequester: false,
      visibility: "public",
      source: "return 1;",
    });
  });

  it("returns the same shape without a source key for a private item and a stranger", async () => {
    await seedItem({ id: "secret", ownerId: "ada", visibility: "private", source: "return 1;" });
    const stranger = await botPage("secret", "bob");
    const anonymous = await botPage("secret");
    const owner = await botPage("secret", "ada");
    expect(stranger.status).toBe(200);
    expect(stranger.body).not.toHaveProperty("source");
    expect(Object.keys(anonymous.body)).toEqual(Object.keys(stranger.body));
    expect(owner.body.source).toBe("return 1;");
    expect(owner.body.ownedByRequester).toBe(true);
    expect(stranger.body.ownedByRequester).toBe(false);
    expect(Object.keys(owner.body).filter((key) => key !== "source")).toEqual(
      Object.keys(stranger.body),
    );
  });

  it("hides unpublished items from everyone", async () => {
    await seedItem({ id: "gone", ownerId: "ada", lifecycle: "unpublished" });
    const response = await botPage("gone", "ada");
    expect(response).toEqual({ status: 404, body: { error: { code: "not-found" } } });
  });

  it.each(["hidden", "taken_down"])(
    "hides %s items from strangers but not from the owner",
    async (moderation) => {
      await seedItem({ id: "flagged", ownerId: "ada", moderation });
      expect((await botPage("flagged", "bob")).status).toBe(404);
      expect((await botPage("flagged")).status).toBe(404);
      expect((await botPage("flagged", "ada")).status).toBe(200);
    },
  );

  it("answers not-found for an unknown item", async () => {
    expect((await botPage("nowhere")).status).toBe(404);
  });

  it("carries the forked-from link", async () => {
    await seedItem({ id: "origin", ownerId: "bob" });
    await seedItem({ id: "copy", ownerId: "ada", fork: { itemId: "origin", revision: 1 } });
    const response = await botPage("copy");
    expect(response.body.forkedFrom).toEqual({ link: { itemId: "origin", handle: "bob" } });
  });
  it("shows no forked-from link for a hidden source", async () => {
    await seedItem({ id: "origin", ownerId: "bob", moderation: "hidden" });
    await seedItem({ id: "copy", ownerId: "ada", fork: { itemId: "origin", revision: 1 } });
    const response = await botPage("copy");
    expect(response.body.forkedFrom).toEqual({ unavailable: true });
  });
});

describe("own items", () => {
  const mine = (player?: string) => send({ path: "/api/me/published", player });

  it("requires a session", async () => {
    expect((await mine()).status).toBe(401);
  });

  it("lists only the caller's live items with status, reason, rating, and rank", async () => {
    await seedItem({ id: "top", ownerId: "bob", rating: 1500, verified: true });
    await seedItem({ id: "mid", ownerId: "ada", rating: 1300, verified: true });
    await seedItem({ id: "gone", ownerId: "ada", lifecycle: "unpublished" });
    await seedItem({ id: "flagged", ownerId: "ada", moderation: "hidden" });
    await env.DB.prepare(
      `UPDATE published_item SET moderationReason = 'reported' WHERE id = 'flagged'`,
    ).run();
    const response = await mine("ada");
    const items = response.body.items as Entry[];
    expect(items.map((entry) => entry.id).sort()).toEqual(["flagged", "mid"]);
    expect(items.find((entry) => entry.id === "mid")).toMatchObject({
      rating: 1300,
      rank: 2,
      moderation: "visible",
      moderationReason: null,
    });
    expect(items.find((entry) => entry.id === "flagged")).toMatchObject({
      rank: null,
      moderation: "hidden",
      moderationReason: "reported",
    });
  });

  it("ranks equal ratings by first-published time then item id", async () => {
    await seedItem({ id: "z-early", ownerId: "bob", rating: 1200, createdAt: NOW, verified: true });
    await seedItem({
      id: "a-late",
      ownerId: "ada",
      rating: 1200,
      createdAt: NOW + 1,
      verified: true,
    });
    await seedItem({
      id: "b-late",
      ownerId: "ada",
      rating: 1200,
      createdAt: NOW + 1,
      verified: true,
    });
    const items = (await mine("ada")).body.items as Entry[];
    const ranks = Object.fromEntries(items.map((entry) => [entry.id, entry.rank]));
    expect(ranks).toEqual({ "a-late": 2, "b-late": 3 });
  });
});
