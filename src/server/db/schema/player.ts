import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { OwnerStatuses } from "../../../core/visibility/facts";
import { user } from "./auth";
import { ForeignColumn, VocabularyColumn } from "./columns";

export const player = sqliteTable(
  "player",
  {
    userId: new ForeignColumn("userId", () => user.id).keyed(),
    handle: text("handle"),
    handleKey: text("handleKey"),
    status: text("status", {
      enum: new VocabularyColumn(OwnerStatuses.ALL.names()).values(),
    }).notNull(),
    createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    uniqueIndex("player_handle_key_unique").on(table.handleKey),
    check("player_status_known", sql`${table.status} IN ('active', 'banned')`),
  ],
);

export const rateEvent = sqliteTable(
  "rate_event",
  {
    id: text("id").primaryKey(),
    userId: new ForeignColumn("userId", () => user.id).column(),
    bucket: text("bucket").notNull(),
    at: integer("at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("rate_event_user_bucket_at").on(table.userId, table.bucket, table.at)],
);
