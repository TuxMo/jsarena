import { env } from "cloudflare:test";
import fc from "fast-check";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  APPEARANCE,
  clearAll,
  count,
  NOW,
  prepareDatabase,
  publishBody,
  recordPublishEvents,
  seedItem,
  seedPlayer,
  send,
} from "./support";

const publish = (player: string | undefined, body: unknown) =>
  send({ method: "POST", path: "/api/published", player, body });

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  await seedPlayer("ada");
  await seedPlayer("bob");
});

describe("publish", () => {
  it("stores the item and revision 1 at rating 1200 and answers with the item id", async () => {
    const response = await publish("ada", publishBody());
    const itemId = response.body.itemId as string;
    expect(response.status).toBe(200);
    expect(response.body.revision).toBe(1);
    const item = await env.DB.prepare(`SELECT * FROM published_item WHERE id = ?`)
      .bind(itemId)
      .first<Record<string, unknown>>();
    expect(item).toMatchObject({
      ownerId: "ada",
      displayName: "Spec Bot",
      description: "Guards the center.",
      visibility: "public",
      lifecycle: "active",
      moderation: "visible",
      currentRevision: 1,
    });
    expect(JSON.parse(item?.appearanceJson as string)).toEqual(APPEARANCE);
    expect(await count("published_revision", "itemId = ? AND rating = 1200", itemId)).toBe(1);
    expect(await count("source_claim", "itemId = ? AND ownerId = 'ada'", itemId)).toBe(1);
    expect(await count("source_owner", "ownerId = 'ada'")).toBe(1);
  });

  it("accepts 280 description characters and refuses the next one", async () => {
    expect((await publish("ada", publishBody({ description: "x".repeat(280) }))).status).toBe(200);
    const refused = await publish("ada", publishBody({ description: "x".repeat(281) }));
    expect(refused).toEqual({
      status: 422,
      body: { error: { code: "description.too-long" } },
    });
  });

  it("requires a session", async () => {
    const response = await publish(undefined, publishBody());
    expect(response.status).toBe(401);
    expect(await count("published_item")).toBe(0);
  });

  it("requires a handle", async () => {
    await seedPlayer("nameless", null);
    const response = await publish("nameless", publishBody());
    expect(response).toEqual({ status: 403, body: { error: { code: "handle.required" } } });
    expect(await count("published_item")).toBe(0);
  });

  it("requires a handle from a session that has no player row", async () => {
    const response = await publish("ghost", publishBody());
    expect(response.body).toEqual({ error: { code: "handle.required" } });
  });

  it("rejects a visibility other than public and stores nothing", async () => {
    const response = await publish("ada", publishBody({ visibility: "private" }));
    expect(response).toEqual({
      status: 422,
      body: { error: { code: "visibility.unsupported" } },
    });
    expect(await count("published_item")).toBe(0);
  });

  it.each([
    ["", "name.empty"],
    ["Admin", "name.disallowed"],
    ["a".repeat(49), "name.too-long"],
    ["bad\u0007name", "name.control"],
  ])("rejects the display name %j as %s", async (displayName, code) => {
    const response = await publish("ada", publishBody({ displayName }));
    expect(response).toEqual({ status: 422, body: { error: { code } } });
    expect(await count("published_item")).toBe(0);
  });

  it.each([
    ["an unknown field", publishBody({ extra: 1 })],
    ["a missing field", { ...publishBody(), versionId: undefined }],
    ["an unknown language", publishBody({ language: "cobol" })],
    [
      "a bad appearance",
      publishBody({
        appearance: {
          seed: -1,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
      }),
    ],
    ["a bad fork source", publishBody({ forkSource: { itemId: "x" } })],
  ])("rejects %s as shape.invalid", async (_name, body) => {
    const response = await publish("ada", body);
    expect(response).toEqual({ status: 400, body: { error: { code: "shape.invalid" } } });
  });

  it("accepts a source of exactly 32768 bytes and rejects one byte more", async () => {
    const accepted = await publish("ada", publishBody({ source: "a".repeat(32_768) }));
    const refused = await publish("ada", publishBody({ source: "a".repeat(32_769) }));
    expect(accepted.status).toBe(200);
    expect(refused).toEqual({ status: 413, body: { error: { code: "payload.too-large" } } });
  });

  it("rejects code another account already holds and stores nothing", async () => {
    await publish("ada", publishBody());
    const response = await publish("bob", publishBody());
    expect(response).toEqual({ status: 409, body: { error: { code: "publish.duplicate" } } });
    expect(await count("published_item", "ownerId = 'bob'")).toBe(0);
    expect(await count("source_claim", "ownerId = 'bob'")).toBe(0);
  });

  it("treats sources that differ only in line endings and trailing blanks as duplicates", async () => {
    await publish("ada", publishBody({ source: "a  \r\nb\t" }));
    const response = await publish("bob", publishBody({ source: "a\nb" }));
    expect(response.body).toEqual({ error: { code: "publish.duplicate" } });
  });

  it("lets one owner publish the same code on two items", async () => {
    const first = await publish("ada", publishBody());
    const second = await publish("ada", publishBody({ displayName: "Second Bot" }));
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(first.body.itemId).not.toBe(second.body.itemId);
  });

  it("scopes case-insensitive name uniqueness to an owner's active bots", async () => {
    await publish("ada", publishBody({ displayName: "Lantern Warden" }));
    const collision = await publish(
      "ada",
      publishBody({ displayName: "  lantern warden  ", source: "return { type: 'wait' };" }),
    );
    const otherOwner = await publish(
      "bob",
      publishBody({ displayName: "LANTERN WARDEN", source: "return { type: 'move' };" }),
    );
    expect(collision).toEqual({ status: 409, body: { error: { code: "name.taken" } } });
    expect(otherOwner.status).toBe(200);
  });

  it("releases a name when its bot is unpublished", async () => {
    const first = await publish("ada", publishBody({ displayName: "Crypt Warden" }));
    await send({ method: "DELETE", path: `/api/published/${first.body.itemId}`, player: "ada" });
    const reused = await publish(
      "ada",
      publishBody({ displayName: "crypt warden", source: "return { type: 'move' };" }),
    );
    expect(reused.status).toBe(200);
  });

  it("accepts the code again once the other holders unpublished it", async () => {
    const first = await publish("ada", publishBody());
    await send({ method: "DELETE", path: `/api/published/${first.body.itemId}`, player: "ada" });
    const response = await publish("bob", publishBody());
    expect(response.status).toBe(200);
  });

  it("lets exactly one of two concurrent publishes of the same code win", async () => {
    const results = await Promise.all([
      publish("ada", publishBody()),
      publish("bob", publishBody()),
    ]);
    const statuses = results.map((result) => result.status).sort();
    expect(statuses).toEqual([200, 409]);
    expect(await count("published_revision")).toBe(1);
  });
});

describe("publish limits", () => {
  it("records every accepted attempt as a rate event", async () => {
    await publish("ada", publishBody());
    expect(await count("rate_event", "userId = 'ada' AND bucket = 'publish'")).toBe(1);
  });

  it("rejects the eleventh request within an hour with a retry-after", async () => {
    const times = Array.from({ length: 10 }, (_unused, index) => Date.now() - 60_000 + index);
    await recordPublishEvents("ada", times);
    const response = await publish("ada", publishBody());
    expect(response.status).toBe(429);
    expect(response.body).toMatchObject({ error: { code: "rate.limited" } });
    const retry = (response.body.error as { retryAfterSeconds: number }).retryAfterSeconds;
    expect(retry).toBeGreaterThan(0);
    expect(retry).toBeLessThanOrEqual(3600);
    expect(await count("published_item")).toBe(0);
  });

  it("accepts again when the earlier events left the window", async () => {
    const old = Array.from({ length: 10 }, (_unused, index) => NOW + index);
    await recordPublishEvents("ada", old);
    expect((await publish("ada", publishBody())).status).toBe(200);
  });

  it("rejects the twenty-first live item as cap.reached", async () => {
    for (let index = 0; index < 20; index += 1) {
      await seedItem({ id: `own-${index}`, ownerId: "ada" });
    }
    const response = await publish("ada", publishBody());
    expect(response).toEqual({ status: 409, body: { error: { code: "cap.reached" } } });
    expect(await count("published_item", "ownerId = 'ada'")).toBe(20);
  });

  it("does not count unpublished items toward the cap", async () => {
    for (let index = 0; index < 20; index += 1) {
      await seedItem({ id: `own-${index}`, ownerId: "ada", lifecycle: "unpublished" });
    }
    expect((await publish("ada", publishBody())).status).toBe(200);
  });
});

describe("publish with a fork source", () => {
  it("stores the fork reference on the new revision", async () => {
    await seedItem({ id: "origin", ownerId: "bob" });
    const response = await publish(
      "ada",
      publishBody({ forkSource: { itemId: "origin", revision: 1 } }),
    );
    const row = await env.DB.prepare(
      `SELECT forkItemId, forkRevision FROM published_revision WHERE itemId = ?`,
    )
      .bind(response.body.itemId)
      .first();
    expect(row).toEqual({ forkItemId: "origin", forkRevision: 1 });
  });

  it.each([
    ["an unknown item", { itemId: "nowhere", revision: 1 }],
    ["an unknown revision", { itemId: "origin", revision: 9 }],
    ["a private item", { itemId: "hidden-one", revision: 1 }],
  ])("rejects %s as fork.invalid", async (_name, forkSource) => {
    await seedItem({ id: "origin", ownerId: "bob" });
    await seedItem({ id: "hidden-one", ownerId: "bob", visibility: "private" });
    const response = await publish("ada", publishBody({ forkSource }));
    expect(response).toEqual({ status: 422, body: { error: { code: "fork.invalid" } } });
    expect(await count("published_item", "ownerId = 'ada'")).toBe(0);
  });
});

describe("publish ownership properties", () => {
  const sources = fc.integer({ min: 0, max: 1_000_000 }).map((n) => `return ${n};`);
  const reset = async () => {
    await clearAll();
    await seedPlayer("ada");
    await seedPlayer("bob");
  };
  it("lets exactly one of two owners win a concurrent publish of the same code", async () => {
    await fc.assert(
      fc.asyncProperty(sources, async (source) => {
        await reset();
        const body = publishBody({ source });
        const results = await Promise.all([publish("ada", body), publish("bob", body)]);
        expect(results.filter((result) => result.status === 200)).toHaveLength(1);
        expect(await count("source_owner")).toBe(1);
      }),
      { numRuns: 100 },
    );
  });
  it("releases the claim on unpublish so another owner can publish the code", async () => {
    await fc.assert(
      fc.asyncProperty(sources, async (source) => {
        await reset();
        const first = await publish("ada", publishBody({ source }));
        await send({
          method: "DELETE",
          path: `/api/published/${first.body.itemId}`,
          player: "ada",
        });
        expect(await count("source_claim")).toBe(0);
        expect((await publish("bob", publishBody({ source }))).status).toBe(200);
      }),
      { numRuns: 100 },
    );
  });
});
