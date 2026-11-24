import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { clearAll, count, prepareDatabase, seedItem, seedPlayer, send } from "./support";

const patch = (player: string | undefined, id: string, body: unknown) =>
  send({ method: "PATCH", path: `/api/published/${id}`, player, body });
const unpublish = (player: string | undefined, id: string) =>
  send({ method: "DELETE", path: `/api/published/${id}`, player });
const edit = (overrides: Record<string, unknown> = {}) => ({
  displayName: "Renamed",
  description: "Controls the center.",
  appearance: {
    seed: 99,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  visibility: "public",
  ...overrides,
});

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  await seedPlayer("ada");
  await seedPlayer("bob");
  await seedItem({ id: "item-a", ownerId: "ada", rating: 1333 });
});

describe("display name and appearance changes", () => {
  it("updates the item only and leaves revisions and ratings alone", async () => {
    const response = await patch("ada", "item-a", edit());
    expect(response).toEqual({ status: 200, body: { itemId: "item-a" } });
    const item = await env.DB.prepare(`SELECT * FROM published_item WHERE id = 'item-a'`).first<
      Record<string, unknown>
    >();
    expect(item).toMatchObject({
      displayName: "Renamed",
      description: "Controls the center.",
      currentRevision: 1,
    });
    expect(JSON.parse(item?.appearanceJson as string)).toEqual({
      seed: 99,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
    expect(await count("published_revision", "rating = 1333")).toBe(1);
    expect(await count("published_revision")).toBe(1);
  });

  it("applies the display name rules", async () => {
    const response = await patch("ada", "item-a", edit({ displayName: "Admin" }));
    expect(response).toEqual({ status: 422, body: { error: { code: "name.disallowed" } } });
    expect(await count("published_item", "displayName = 'Bot item-a'")).toBe(1);
  });

  it("refuses another active bot's name without changing identity", async () => {
    await seedItem({ id: "item-b", ownerId: "ada", displayName: "Taken Name" });
    const response = await patch("ada", "item-a", edit({ displayName: " taken name " }));
    expect(response).toEqual({ status: 409, body: { error: { code: "name.taken" } } });
    expect(await count("published_item", "id = 'item-a' AND displayName = 'Bot item-a'")).toBe(1);
  });

  it("rejects an unsupported visibility and changes nothing", async () => {
    const response = await patch("ada", "item-a", edit({ visibility: "private" }));
    expect(response.body).toEqual({ error: { code: "visibility.unsupported" } });
    expect(await count("published_item", "visibility = 'public'")).toBe(1);
  });

  it("rejects unknown fields and a source field as shape.invalid", async () => {
    const response = await patch("ada", "item-a", edit({ source: "return 1;" }));
    expect(response.body).toEqual({ error: { code: "shape.invalid" } });
  });

  it("answers not-found for another owner, an unknown item, and an unpublished item", async () => {
    await seedItem({ id: "item-gone", ownerId: "ada", lifecycle: "unpublished" });
    expect((await patch("bob", "item-a", edit())).body).toEqual({ error: { code: "not-found" } });
    expect((await patch("ada", "nowhere", edit())).status).toBe(404);
    expect((await patch("ada", "item-gone", edit())).status).toBe(404);
  });

  it("requires a session", async () => {
    expect((await patch(undefined, "item-a", edit())).status).toBe(401);
  });
});

describe("unpublish", () => {
  it("removes the item from the live set, releases claims, and keeps revisions", async () => {
    const response = await unpublish("ada", "item-a");
    expect(response).toEqual({ status: 200, body: { itemId: "item-a" } });
    expect(await count("published_item", "lifecycle = 'unpublished'")).toBe(1);
    expect(await count("source_claim")).toBe(0);
    expect(await count("source_owner")).toBe(0);
    expect(await count("published_revision", "rating = 1333")).toBe(1);
  });

  it("keeps the owner row while another claim of the same code remains", async () => {
    await seedItem({ id: "item-b", ownerId: "ada", hash: "hash-item-a" });
    await unpublish("ada", "item-a");
    expect(await count("source_claim")).toBe(1);
    expect(await count("source_owner")).toBe(1);
  });

  it("answers not-found for another owner, an unknown item, and an item already unpublished", async () => {
    expect((await unpublish("bob", "item-a")).body).toEqual({ error: { code: "not-found" } });
    expect((await unpublish("ada", "nowhere")).status).toBe(404);
    await unpublish("ada", "item-a");
    expect((await unpublish("ada", "item-a")).status).toBe(404);
    expect(await count("published_item", "lifecycle = 'active'")).toBe(0);
  });

  it("requires a session", async () => {
    expect((await unpublish(undefined, "item-a")).status).toBe(401);
  });
});
