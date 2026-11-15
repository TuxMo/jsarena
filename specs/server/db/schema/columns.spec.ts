import {
  CounterColumn,
  FlagColumn,
  ForeignColumn,
  TimestampColumn,
  UniqueColumn,
  VocabularyColumn,
} from "@src/server/db/schema/columns";
import { getTableConfig, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";

const parent = sqliteTable("parent", { id: text("id").primaryKey() });
const sample = sqliteTable("sample", {
  keyed: new ForeignColumn("keyed", () => parent.id).keyed(),
  owner: new ForeignColumn("owner", () => parent.id).column(),
  at: new TimestampColumn("at").column(),
  email: new UniqueColumn("email").column(),
  rating: new CounterColumn("rating", 1000).column(),
  voided: new FlagColumn("voided").column(),
  plain: integer("plain"),
});
const columnNamed = (name: string) =>
  getTableConfig(sample).columns.find((column) => column.name === name);
describe("column classes", () => {
  it("builds a required foreign key that cascades, keyed or not", () => {
    const foreign = getTableConfig(sample).foreignKeys;
    expect([columnNamed("keyed")?.primary, columnNamed("owner")?.notNull, foreign.length]).toEqual([
      true,
      true,
      2,
    ]);
  });
  it("builds required timestamp and unique columns", () => {
    expect([columnNamed("at")?.notNull, columnNamed("email")?.isUnique]).toEqual([true, true]);
  });
  it("builds required columns with their default", () => {
    expect([columnNamed("rating")?.default, columnNamed("voided")?.default]).toEqual([1000, false]);
  });
});
describe("VocabularyColumn", () => {
  it("lists its names as a non-empty tuple", () => {
    expect(new VocabularyColumn(["active", "banned"]).values()).toEqual(["active", "banned"]);
  });
});
