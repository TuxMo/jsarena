import { applyD1Migrations, env } from "cloudflare:test";
import * as schema from "@src/server/db/schema";
import { getTableConfig, type SQLiteTable } from "drizzle-orm/sqlite-core";
import { beforeAll, describe, expect, it } from "vitest";
import { repositoryMigrations } from "../migrations";

const tables = Object.values(schema) as SQLiteTable[];

const storedColumns = async (table: string): Promise<string[]> => {
  const { results } = await env.DB.prepare(`SELECT name FROM pragma_table_info(?)`)
    .bind(table)
    .all<{ name: string }>();
  return results.map((column) => column.name).sort();
};

const storedForeignTargets = async (table: string): Promise<string[]> => {
  const { results } = await env.DB.prepare(
    `SELECT "table" AS target FROM pragma_foreign_key_list(?)`,
  )
    .bind(table)
    .all<{ target: string }>();
  return [...new Set(results.map((row) => row.target))].sort();
};

beforeAll(async () => {
  await applyD1Migrations(env.DB, repositoryMigrations());
});

describe("schema definition", () => {
  it("exports every table the migrations create", async () => {
    const { results } = await env.DB.prepare(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'd1_%' AND name NOT LIKE 'sqlite_%'`,
    ).all<{ name: string }>();
    const defined = tables.map((table) => getTableConfig(table).name).sort();
    expect(defined).toEqual(results.map((row) => row.name).sort());
  });

  it.each(tables.map((table) => [getTableConfig(table).name, table] as const))(
    "describes the stored columns and references of %s",
    async (name, table) => {
      const config = getTableConfig(table);
      const targets = config.foreignKeys.map(
        (key) => getTableConfig(key.reference().foreignTable).name,
      );
      expect(config.columns.map((column) => column.name).sort()).toEqual(await storedColumns(name));
      expect([...new Set(targets)].sort()).toEqual(await storedForeignTargets(name));
    },
  );
});
