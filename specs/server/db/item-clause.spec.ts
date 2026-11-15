import { ItemClause } from "@src/server/db/item-clause";
import type { SQL } from "drizzle-orm";
import { SQLiteSyncDialect } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";

const rendered = (clause: SQL | undefined) =>
  clause === undefined ? "" : new SQLiteSyncDialect().sqlToQuery(clause).sql;
describe("ItemClause", () => {
  it("joins an item to the revision it currently points at", () => {
    expect(rendered(ItemClause.LATEST_REVISION.sql())).toBe(
      '("published_revision"."itemId" = "published_item"."id" and "published_revision"."number" = "published_item"."currentRevision")',
    );
  });
  it("joins an item to its owner player", () => {
    expect(rendered(ItemClause.OWNER.sql())).toBe('"player"."userId" = "published_item"."ownerId"');
  });
});
