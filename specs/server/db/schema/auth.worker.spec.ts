import { env } from "cloudflare:workers";
import { account, session, user } from "@src/server/db/schema/auth";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { beforeAll, describe, expect, it } from "vitest";
import { applyAuthTables } from "../../auth/auth-tables";

const USER_ID = "user-one";
const NOW = 1_000;

const insertUser = (id: string) =>
  env.DB.prepare(`INSERT INTO "user" VALUES (?, 'player', ?, 0, NULL, ?, ?)`).bind(
    id,
    id,
    NOW,
    NOW,
  );

const insertAccount = (id: string, subject: string) =>
  env.DB.prepare(
    `INSERT INTO "account" (id, accountId, providerId, userId, createdAt, updatedAt) VALUES (?, ?, 'google', ?, ?, ?)`,
  ).bind(id, subject, USER_ID, NOW, NOW);

beforeAll(async () => {
  await applyAuthTables(env.DB);
  await env.DB.batch([insertUser(USER_ID), insertAccount("link-one", "subject-one")]);
});

describe("auth schema", () => {
  it("rejects a second link to the same Google subject", async () => {
    await expect(insertAccount("link-two", "subject-one").run()).rejects.toThrow(/UNIQUE/i);
  });

  it("allows another subject for the same provider", async () => {
    await expect(insertAccount("link-three", "subject-three").run()).resolves.toBeDefined();
  });

  it("cascades session and account deletion from the user", () => {
    const keys = [session, account].map((table) => getTableConfig(table).foreignKeys[0]);
    const targets = keys.map((key) => key?.reference().foreignTable);
    expect(targets).toEqual([user, user]);
    expect(keys.map((key) => key?.onDelete)).toEqual(["cascade", "cascade"]);
  });
});
