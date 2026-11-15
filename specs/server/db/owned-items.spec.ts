import { AccountId } from "@src/core/identity/account-id";
import { OwnedItems } from "@src/server/db/owned-items";
import { SQLiteSyncDialect } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";

describe("OwnedItems", () => {
  it("selects the active items of one owner", () => {
    const clause = new OwnedItems(AccountId.parse("ada")).live();
    const query = clause === undefined ? undefined : new SQLiteSyncDialect().sqlToQuery(clause);
    expect([query?.sql, query?.params]).toEqual([
      '("published_item"."ownerId" = ? and "published_item"."lifecycle" = ?)',
      ["ada", "active"],
    ]);
  });
});
