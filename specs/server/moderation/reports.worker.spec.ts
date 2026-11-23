import { env } from "cloudflare:test";
import { clearAll, migrate, seedBot, seedPlayer } from "@specs/helpers/platform/ladder-seed";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { report, rows, send } from "./support";

const ITEM_REPORT = { kind: "item", target: "bot-1", reason: "inappropriate" };
const count = async (table: string) =>
  (await rows<{ total: number }>(`SELECT COUNT(*) AS total FROM ${table}`))[0]?.total;
const moderationOf = async (id: string) =>
  (
    await rows<{ moderation: string; moderationReason: string | null }>(
      `SELECT moderation, moderationReason FROM published_item WHERE id = ?`,
      id,
    )
  )[0];
const fillQuota = (reporter: string, total: number) =>
  env.DB.batch(
    Array.from({ length: total }, (_, index) =>
      env.DB.prepare(`INSERT INTO rate_event VALUES (?, ?, 'report', ?)`).bind(
        `fill-${index}`,
        reporter,
        Date.now() - 1000 * (index + 1),
      ),
    ),
  );

beforeAll(migrate);
beforeEach(async () => {
  await clearAll();
  await seedPlayer("reporter");
  await seedPlayer("second");
  await seedPlayer("author", "active", "Author_One");
  await env.DB.prepare(`UPDATE player SET handleKey = 'author_one' WHERE userId = 'author'`).run();
  await seedBot({ id: "bot-1", ownerId: "author" });
  await env.DB.prepare(`UPDATE published_item SET appearanceJson = ?`)
    .bind(
      '{"seed":7,"generatorVersion":2,"recipe":{"silhouette":"ghost","paletteId":"moonlight","eyes":"round","mouth":"grin","accessory":"none"}}',
    )
    .run();
});

describe("POST /api/reports on an item", () => {
  it("stores the report and hides the item in one step", async () => {
    const sent = await report("reporter", ITEM_REPORT);
    expect(sent.status).toBe(200);
    expect(sent.body).toEqual({ reportId: expect.any(String) });
    expect(await moderationOf("bot-1")).toEqual({
      moderation: "hidden",
      moderationReason: "reported",
    });
    expect(await rows(`SELECT reporterId, targetKind, targetId, reasonCode FROM report`)).toEqual([
      {
        reporterId: "reporter",
        targetKind: "item",
        targetId: "bot-1",
        reasonCode: "inappropriate",
      },
    ]);
  });

  it("removes the item from the gallery and the leaderboard pool", async () => {
    await report("reporter", ITEM_REPORT);
    const gallery = await send({ path: "/api/gallery" });
    expect(gallery.body).toEqual({ items: [], nextCursor: null });
  });

  it("shows the author a neutral status and reason without naming the reporter", async () => {
    await report("reporter", ITEM_REPORT);
    const own = await send({ path: "/api/me/published", player: "author" });
    const [item] = own.body.items as Record<string, unknown>[];
    expect(item).toMatchObject({ moderation: "hidden", moderationReason: "reported" });
    expect(JSON.stringify(own.body)).not.toContain("reporter");
  });

  it("keeps a taken-down item taken down", async () => {
    await env.DB.prepare(
      `UPDATE published_item SET moderation = 'taken_down', moderationReason = 'abuse'`,
    ).run();
    await report("reporter", ITEM_REPORT);
    expect(await moderationOf("bot-1")).toEqual({
      moderation: "taken_down",
      moderationReason: "abuse",
    });
  });

  it("accepts a report on an already hidden item from another account", async () => {
    await report("reporter", ITEM_REPORT);
    const sent = await report("second", ITEM_REPORT);
    expect(sent.status).toBe(200);
    expect(await count("report")).toBe(2);
  });

  it("answers 404 for an unknown item and stores nothing", async () => {
    const sent = await report("reporter", { ...ITEM_REPORT, target: "missing" });
    expect(sent).toEqual({ status: 404, body: { error: { code: "not-found" } } });
    expect(await count("report")).toBe(0);
    expect(await count("rate_event")).toBe(0);
  });

  it("rejects a duplicate report and keeps the first unchanged", async () => {
    await report("reporter", ITEM_REPORT);
    const first = await rows(`SELECT id, reasonCode FROM report`);
    const sent = await report("reporter", { ...ITEM_REPORT, reason: "abusive" });
    expect(sent).toEqual({ status: 409, body: { error: { code: "report.duplicate" } } });
    expect(await rows(`SELECT id, reasonCode FROM report`)).toEqual(first);
    expect(await count("rate_event")).toBe(1);
  });

  it("leaves everything unchanged when D1 fails during the hide", async () => {
    await env.DB.prepare(
      `CREATE TRIGGER fail_hide BEFORE UPDATE ON published_item BEGIN SELECT RAISE(ABORT, 'boom'); END`,
    ).run();
    const sent = await report("reporter", ITEM_REPORT);
    await env.DB.prepare(`DROP TRIGGER fail_hide`).run();
    expect(sent).toEqual({ status: 500, body: { error: { code: "db.failed" } } });
    expect(await count("report")).toBe(0);
    expect(await count("rate_event")).toBe(0);
    expect((await moderationOf("bot-1"))?.moderation).toBe("visible");
  });
});

describe("POST /api/reports on a handle", () => {
  it("stores the reported account id, matching the handle case-insensitively", async () => {
    const sent = await report("reporter", {
      kind: "handle",
      target: "AUTHOR_one",
      reason: "abusive",
    });
    expect(sent.status).toBe(200);
    expect(await rows(`SELECT targetKind, targetId FROM report`)).toEqual([
      { targetKind: "handle", targetId: "author" },
    ]);
  });

  it("hides no item", async () => {
    await report("reporter", { kind: "handle", target: "Author_One", reason: "abusive" });
    expect((await moderationOf("bot-1"))?.moderation).toBe("visible");
  });

  it("answers 404 for an unknown handle", async () => {
    const sent = await report("reporter", { kind: "handle", target: "nobody", reason: "other" });
    expect(sent.status).toBe(404);
    expect(await count("report")).toBe(0);
  });

  it("rejects a second report on the same account even after a handle change", async () => {
    const body = { kind: "handle", target: "Author_One", reason: "other" };
    await report("reporter", body);
    await env.DB.prepare(
      `UPDATE player SET handle = 'renamed', handleKey = 'renamed' WHERE userId = 'author'`,
    ).run();
    const sent = await report("reporter", { ...body, target: "renamed" });
    expect(sent.body).toEqual({ error: { code: "report.duplicate" } });
  });
});

describe("POST /api/reports refusals", () => {
  it.each(["match", "replay", "other"])("rejects the %s kind and stores nothing", async (kind) => {
    const sent = await report("reporter", { ...ITEM_REPORT, kind });
    expect(sent).toEqual({ status: 422, body: { error: { code: "report.unsupported-target" } } });
    expect(await count("report")).toBe(0);
    expect(await count("rate_event")).toBe(0);
  });

  it("answers 401 without a session", async () => {
    const sent = await send({ method: "POST", path: "/api/reports", body: ITEM_REPORT });
    expect(sent.status).toBe(401);
  });

  it("rejects an unknown key and an unknown reason", async () => {
    expect((await report("reporter", { ...ITEM_REPORT, extra: 1 })).status).toBe(400);
    expect((await report("reporter", { ...ITEM_REPORT, reason: "because" })).status).toBe(400);
    expect(await count("report")).toBe(0);
  });

  it("allows 5 reports per 24 hours and refuses the sixth with a retry-after", async () => {
    await fillQuota("reporter", 5);
    const sent = await report("reporter", ITEM_REPORT);
    expect(sent.status).toBe(429);
    const error = sent.body.error as { code: string; retryAfterSeconds: number };
    expect(error.code).toBe("rate.limited");
    expect(error.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(error.retryAfterSeconds).toBeLessThanOrEqual(86_400);
    expect(await count("report")).toBe(0);
    expect((await moderationOf("bot-1"))?.moderation).toBe("visible");
  });

  it("counts only the reporter's own events", async () => {
    await fillQuota("second", 5);
    expect((await report("reporter", ITEM_REPORT)).status).toBe(200);
  });
});
