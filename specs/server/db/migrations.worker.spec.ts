import { applyD1Migrations, type D1Migration, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { repositoryMigrations } from "./migrations";

const MIGRATIONS_TABLE = "d1_migrations";

const appliedNames = async (): Promise<string[]> => {
  const { results } = await env.DB.prepare(`SELECT name FROM ${MIGRATIONS_TABLE} ORDER BY id`).all<{
    name: string;
  }>();
  return results.map((row) => row.name);
};

const tableExists = async (name: string): Promise<boolean> => {
  const row = await env.DB.prepare(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?`,
  )
    .bind(name)
    .first();
  return row !== null;
};

const brokenMigration: D1Migration = {
  name: "9998_broken.sql",
  queries: ["CREATE TABLE half_done (value TEXT)", "INSERT INTO missing_table VALUES (1)"],
};

const laterMigration: D1Migration = {
  name: "9999_later.sql",
  queries: ["CREATE TABLE later_table (value TEXT)"],
};

describe("repository migrations", () => {
  it("applies every migration once, in ascending order, recording each by name", async () => {
    const migrations = repositoryMigrations();
    await applyD1Migrations(env.DB, migrations);
    const names = migrations.map((migration) => migration.name);
    expect(names).toEqual([...names].sort());
    expect(await appliedNames()).toEqual(names);
    expect(await tableExists("player")).toBe(true);
  });

  it("skips applied migrations and leaves stored rows unchanged", async () => {
    const migrations = repositoryMigrations();
    await applyD1Migrations(env.DB, migrations);
    await env.DB.prepare(`INSERT INTO verification VALUES ('v', 'i', 'x', 1, 1, 1)`).run();
    const before = await appliedNames();
    await applyD1Migrations(env.DB, migrations);
    expect(await appliedNames()).toEqual(before);
    const count = await env.DB.prepare(`SELECT COUNT(*) AS total FROM verification`).first("total");
    expect(count).toBe(1);
  });

  it("stops at a failing migration, leaves no partial change, and applies nothing later", async () => {
    const migrations = repositoryMigrations();
    await expect(
      applyD1Migrations(env.DB, [...migrations, brokenMigration, laterMigration]),
    ).rejects.toThrow(/missing_table/);
    expect(await appliedNames()).toEqual(migrations.map((migration) => migration.name));
    expect(await tableExists("half_done")).toBe(false);
    expect(await tableExists("later_table")).toBe(false);
  });
});
