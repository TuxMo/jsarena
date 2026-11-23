import { env } from "cloudflare:test";
import { clearAll, migrate, seedBot, seedPlayer } from "@specs/helpers/platform/ladder-seed";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ownerCall, report, rows, send } from "./support";

const DAY = 86_400_000;
const TAKEDOWN = { itemId: "bot-1", action: "takedown", reason: "abuse" };
const takedown = (body: unknown) =>
  ownerCall({ method: "POST", path: "/api/owner/takedowns", body });
const state = async () =>
  (
    await rows<{ moderation: string; moderationReason: string | null }>(
      `SELECT moderation, moderationReason FROM published_item WHERE id = 'bot-1'`,
    )
  )[0];
const total = async (table: string) =>
  (await rows<{ total: number }>(`SELECT COUNT(*) AS total FROM ${table}`))[0]?.total;
const seedMatch = (id: string, seed: number, verification: string, submittedAt: number) =>
  env.DB.prepare(
    `INSERT INTO ranked_match (id, seed, challengerId, challengerItemId, challengerRevision, pairKey, engineVersion, replayJson, winner, verification, submittedAt) VALUES (?, ?, 'author', 'bot-1', 1, 'pair', '1', '{}', 'challenger', ?, ?)`,
  )
    .bind(id, seed, verification, submittedAt)
    .run();
const marked = () =>
  rows<{ id: string }>(`SELECT id FROM ranked_match WHERE recheckMarked = 1 ORDER BY id`);

beforeAll(migrate);
beforeEach(async () => {
  await clearAll();
  await env.DB.prepare(`DELETE FROM takedown`).run();
  await seedPlayer("reporter");
  await seedPlayer("author");
  await seedBot({ id: "bot-1", ownerId: "author", rating: 1337 });
  await env.DB.prepare(`UPDATE published_item SET appearanceJson = ?`)
    .bind(
      '{"seed":7,"generatorVersion":2,"recipe":{"silhouette":"ghost","paletteId":"moonlight","eyes":"round","mouth":"grin","accessory":"none"}}',
    )
    .run();
});

describe("owner route registration", () => {
  it.each([
    ["GET", "/api/owner/reports"],
    ["POST", "/api/owner/rechecks"],
    ["POST", "/api/owner/takedowns"],
  ])("guards %s %s with the owner token", async (method, path) => {
    const sent = await send({ method, path, body: method === "GET" ? undefined : {} });
    expect(sent).toEqual({ status: 401, body: { error: { code: "owner.refused" } } });
  });
});
describe("owner credentials", () => {
  const refused = { status: 401, body: { error: { code: "owner.refused" } } };

  it.each([undefined, "wrong-token"])("refuse a takedown with token %s", async (token) => {
    const base = { method: "POST", path: "/api/owner/takedowns", body: TAKEDOWN };
    const sent = await send(token === undefined ? base : { ...base, token });
    expect(sent).toEqual(refused);
    expect((await state())?.moderation).toBe("visible");
    expect(await total("takedown")).toBe(0);
  });

  it("refuse a review and a recheck mark and change no data", async () => {
    await seedMatch("m1", 1, "submitted", Date.now());
    expect(await send({ path: "/api/owner/reports" })).toEqual(refused);
    const body = { accountId: "author" };
    expect(await send({ method: "POST", path: "/api/owner/rechecks", body })).toEqual(refused);
    expect(await marked()).toEqual([]);
  });

  it("refuse a session holder without the owner token", async () => {
    const sent = await send({ path: "/api/owner/reports", player: "author" });
    expect(sent.status).toBe(401);
  });
});

describe("GET /api/owner/reports", () => {
  it("lists reports with the reported account for items and handles", async () => {
    await report("reporter", { kind: "item", target: "bot-1", reason: "abusive" });
    await report("reporter", { kind: "handle", target: "h-author", reason: "other" });
    const sent = await ownerCall({ path: "/api/owner/reports" });
    expect(sent.status).toBe(200);
    const reports = sent.body.reports as Record<string, unknown>[];
    expect(reports).toHaveLength(2);
    expect(reports).toContainEqual(
      expect.objectContaining({ kind: "item", targetId: "bot-1", accountId: "author" }),
    );
    expect(reports).toContainEqual(
      expect.objectContaining({ kind: "handle", targetId: "author", accountId: "author" }),
    );
  });

  it("answers an empty list when nothing was reported", async () => {
    expect(await ownerCall({ path: "/api/owner/reports" })).toEqual({
      status: 200,
      body: { reports: [] },
    });
  });
});

describe("POST /api/owner/takedowns", () => {
  it("takes the item down, records it, and removes it from the gallery", async () => {
    const sent = await takedown(TAKEDOWN);
    expect(sent).toEqual({ status: 200, body: { itemId: "bot-1", moderation: "taken_down" } });
    expect(await state()).toEqual({ moderation: "taken_down", moderationReason: "abuse" });
    expect(await rows(`SELECT publishedId, reasonCode, action FROM takedown`)).toEqual([
      { publishedId: "bot-1", reasonCode: "abuse", action: "takedown" },
    ]);
    expect((await send({ path: "/api/gallery" })).body.items).toEqual([]);
  });

  it("shows the author a neutral taken-down status and reason", async () => {
    await takedown(TAKEDOWN);
    const own = await send({ path: "/api/me/published", player: "author" });
    const [item] = own.body.items as Record<string, unknown>[];
    expect(item).toMatchObject({ moderation: "taken_down", moderationReason: "abuse" });
  });

  it("restores a hidden item with its rating unchanged and records the restore", async () => {
    await report("reporter", { kind: "item", target: "bot-1", reason: "abusive" });
    const sent = await takedown({ ...TAKEDOWN, action: "restore" });
    expect(sent.body).toEqual({ itemId: "bot-1", moderation: "visible" });
    expect(await state()).toEqual({ moderation: "visible", moderationReason: null });
    const gallery = await send({ path: "/api/gallery" });
    expect(gallery.body.items).toEqual([expect.objectContaining({ id: "bot-1", rating: 1337 })]);
    expect(await rows(`SELECT action FROM takedown`)).toEqual([{ action: "restore" }]);
  });

  it("answers 404 for an unknown item and records nothing", async () => {
    const sent = await takedown({ ...TAKEDOWN, itemId: "missing" });
    expect(sent).toEqual({ status: 404, body: { error: { code: "not-found" } } });
    expect(await total("takedown")).toBe(0);
  });

  it("rejects an unknown action", async () => {
    expect((await takedown({ ...TAKEDOWN, action: "ban" })).status).toBe(400);
    expect(await total("takedown")).toBe(0);
  });

  it("leaves the item unchanged when the record cannot be written", async () => {
    await env.DB.prepare(
      `CREATE TRIGGER fail_record BEFORE INSERT ON takedown BEGIN SELECT RAISE(ABORT, 'boom'); END`,
    ).run();
    const sent = await takedown(TAKEDOWN);
    await env.DB.prepare(`DROP TRIGGER fail_record`).run();
    expect(sent).toEqual({ status: 500, body: { error: { code: "db.failed" } } });
    expect((await state())?.moderation).toBe("visible");
  });
});

describe("POST /api/owner/rechecks", () => {
  const mark = (accountId: string) =>
    ownerCall({ method: "POST", path: "/api/owner/rechecks", body: { accountId } });

  it("marks only the account's recent submitted matches", async () => {
    await seedMatch("recent", 1, "submitted", Date.now() - DAY);
    await seedMatch("old", 2, "submitted", Date.now() - 40 * DAY);
    await seedMatch("verified", 3, "verified", Date.now());
    const sent = await mark("author");
    expect(sent).toEqual({ status: 200, body: { marked: 1 } });
    expect(await marked()).toEqual([{ id: "recent" }]);
  });

  it("marks nothing for another account's matches", async () => {
    await seedMatch("theirs", 1, "submitted", Date.now());
    expect((await mark("reporter")).body).toEqual({ marked: 0 });
    expect(await marked()).toEqual([]);
  });

  it("answers 404 for an unknown account", async () => {
    expect(await mark("nobody")).toEqual({
      status: 404,
      body: { error: { code: "not-found" } },
    });
  });
});
