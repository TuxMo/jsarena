import { env } from "cloudflare:test";
import fc from "fast-check";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  clearAll,
  count,
  prepareDatabase,
  publishBody,
  recordPublishEvents,
  seedItem,
  seedPlayer,
  send,
} from "./support";

const publish = (player: string, body: unknown) =>
  send({ method: "POST", path: "/api/published", player, body });
const republish = (player: string | undefined, id: string, body: unknown) =>
  send({ method: "PUT", path: `/api/published/${id}`, player, body });

async function firstItem(source = "return 1;") {
  const response = await publish("ada", publishBody({ source }));
  return response.body.itemId as string;
}

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  await seedPlayer("ada");
  await seedPlayer("bob");
});

describe("republish", () => {
  it("creates the next revision at rating 1200 and moves the item to it", async () => {
    const id = await firstItem();
    await env.DB.prepare(`UPDATE published_revision SET rating = 1300 WHERE itemId = ?`)
      .bind(id)
      .run();
    const before = await env.DB.prepare(`SELECT createdAt FROM published_item WHERE id = ?`)
      .bind(id)
      .first<number>("createdAt");
    const response = await republish("ada", id, publishBody({ source: "return 2;" }));
    expect(response).toEqual({ status: 200, body: { itemId: id, revision: 2 } });
    const item = await env.DB.prepare(`SELECT * FROM published_item WHERE id = ?`)
      .bind(id)
      .first<Record<string, unknown>>();
    expect(item).toMatchObject({ currentRevision: 2, createdAt: before });
    const ratings = await env.DB.prepare(
      `SELECT number, rating, source FROM published_revision WHERE itemId = ? ORDER BY number`,
    )
      .bind(id)
      .all();
    expect(ratings.results).toEqual([
      { number: 1, rating: 1300, source: "return 1;" },
      { number: 2, rating: 1200, source: "return 2;" },
    ]);
    expect(await count("source_claim", "itemId = ?", id)).toBe(2);
  });

  it("rejects the same code as publish.no-change and creates nothing", async () => {
    const id = await firstItem();
    const response = await republish("ada", id, publishBody({ source: "return 1;" }));
    expect(response).toEqual({ status: 409, body: { error: { code: "publish.no-change" } } });
    expect(await count("published_revision", "itemId = ?", id)).toBe(1);
  });

  it("rejects code that differs only in blanks and line endings as no change", async () => {
    const id = await firstItem("a\nb");
    const response = await republish("ada", id, publishBody({ source: "a  \r\nb\t" }));
    expect(response.body).toEqual({ error: { code: "publish.no-change" } });
  });

  it("accepts a revert to an older revision as a new revision at 1200", async () => {
    const id = await firstItem("return 1;");
    await env.DB.prepare(`UPDATE published_revision SET rating = 1300 WHERE itemId = ?`)
      .bind(id)
      .run();
    await republish("ada", id, publishBody({ source: "return 2;" }));
    const response = await republish("ada", id, publishBody({ source: "return 1;" }));
    expect(response.body).toEqual({ itemId: id, revision: 3 });
    expect(await count("published_revision", "itemId = ? AND rating = 1200", id)).toBe(2);
    expect(await count("published_revision", "itemId = ? AND rating = 1300", id)).toBe(1);
  });

  it("accepts code held by the same owner on another item", async () => {
    const id = await firstItem("return 1;");
    await publish("ada", publishBody({ source: "return 2;" }));
    const response = await republish("ada", id, publishBody({ source: "return 2;" }));
    expect(response.status).toBe(200);
  });

  it("rejects code another account holds", async () => {
    const id = await firstItem("return 1;");
    await publish("bob", publishBody({ source: "return 9;" }));
    const response = await republish("ada", id, publishBody({ source: "return 9;" }));
    expect(response.body).toEqual({ error: { code: "publish.duplicate" } });
    expect(await count("published_revision", "itemId = ?", id)).toBe(1);
  });

  it("answers not-found for an item of another owner, an unknown item, and an unpublished item", async () => {
    const id = await firstItem();
    await seedItem({ id: "gone", ownerId: "ada", lifecycle: "unpublished" });
    const body = publishBody({ source: "return 2;" });
    expect((await republish("bob", id, body)).body).toEqual({ error: { code: "not-found" } });
    expect((await republish("ada", "nowhere", body)).status).toBe(404);
    expect((await republish("ada", "gone", body)).status).toBe(404);
  });

  it("requires a session and a handle", async () => {
    const id = await firstItem();
    await seedPlayer("nameless", null);
    expect((await republish(undefined, id, publishBody())).status).toBe(401);
    const response = await republish("nameless", id, publishBody());
    expect(response.body).toEqual({ error: { code: "handle.required" } });
  });

  it("applies the publish rate limit", async () => {
    const id = await firstItem();
    const times = Array.from({ length: 10 }, (_unused, index) => Date.now() - 1000 + index);
    await recordPublishEvents("ada", times);
    const response = await republish("ada", id, publishBody({ source: "return 2;" }));
    expect(response.status).toBe(429);
  });

  it("rejects a bad display name, an unsupported visibility, and an invalid fork source", async () => {
    const id = await firstItem();
    const named = await republish("ada", id, publishBody({ source: "x", displayName: "" }));
    const hidden = await republish("ada", id, publishBody({ source: "x", visibility: "private" }));
    const forked = await republish(
      "ada",
      id,
      publishBody({ source: "x", forkSource: { itemId: "nowhere", revision: 1 } }),
    );
    expect(named.body).toEqual({ error: { code: "name.empty" } });
    expect(hidden.body).toEqual({ error: { code: "visibility.unsupported" } });
    expect(forked.body).toEqual({ error: { code: "fork.invalid" } });
    expect(await count("published_revision", "itemId = ?", id)).toBe(1);
  });

  it("creates one revision when two identical republishes race", async () => {
    const id = await firstItem();
    const body = publishBody({ source: "return 2;" });
    const results = await Promise.all([republish("ada", id, body), republish("ada", id, body)]);
    expect(results.map((result) => result.status).sort()).toEqual([200, 409]);
    expect(await count("published_revision", "itemId = ?", id)).toBe(2);
  });

  it("reports a failed write after a race that changes nothing about the decision", async () => {
    const id = await firstItem();
    const results = await Promise.all([
      republish("ada", id, publishBody({ source: "return 2;" })),
      republish("ada", id, publishBody({ source: "return 3;" })),
    ]);
    const failed = results.find((result) => result.status !== 200);
    expect(results.filter((result) => result.status === 200)).toHaveLength(1);
    expect(failed?.body).toEqual({ error: { code: "db.failed" } });
  });
});

describe("revision rating isolation properties", () => {
  it("starts every republish at 1200 and leaves earlier revisions at their ratings", async () => {
    const ratings = fc.array(fc.integer({ min: 100, max: 2800 }), { minLength: 1, maxLength: 3 });
    await fc.assert(
      fc.asyncProperty(ratings, async (earlier) => {
        await clearAll();
        await seedPlayer("ada");
        const id = await firstItem("return 0;");
        for (const [index, rating] of earlier.entries()) {
          await env.DB.prepare(
            `UPDATE published_revision SET rating = ? WHERE itemId = ? AND number = ?`,
          )
            .bind(rating, id, index + 1)
            .run();
          await republish("ada", id, publishBody({ source: `return ${index + 1};` }));
        }
        const stored = await env.DB.prepare(
          `SELECT rating FROM published_revision WHERE itemId = ? ORDER BY number`,
        )
          .bind(id)
          .all<{ rating: number }>();
        expect(stored.results.map((row) => row.rating)).toEqual([...earlier, 1200]);
      }),
      { numRuns: 100 },
    );
  });
});
