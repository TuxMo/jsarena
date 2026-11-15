import { sql } from "drizzle-orm";
import { check, foreignKey, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";
import { ForeignColumn, TimestampColumn } from "./columns";

export const strategyVersion = sqliteTable(
  "strategy_version",
  {
    userId: new ForeignColumn("userId", () => user.id).column(),
    id: text("id").notNull(),
    language: text("language").notNull(),
    source: text("source").notNull(),
    metadataJson: text("metadataJson").notNull(),
    contentHash: text("contentHash").notNull(),
    savedAt: new TimestampColumn("savedAt").column(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.id] })],
);

export const draft = sqliteTable(
  "draft",
  {
    userId: new ForeignColumn("userId", () => user.id).column(),
    key: text("key").notNull(),
    schemaVersion: integer("schemaVersion").notNull(),
    kind: text("kind").notNull(),
    revision: integer("revision").notNull(),
    forkItemId: text("forkItemId"),
    forkRevision: integer("forkRevision"),
    updatedAt: new TimestampColumn("updatedAt").column(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.key] }),
    check("draft_fork_pair", sql`(${table.forkItemId} IS NULL) = (${table.forkRevision} IS NULL)`),
  ],
);

export const draftVersion = sqliteTable(
  "draft_version",
  {
    userId: text("userId").notNull(),
    draftKey: text("draftKey").notNull(),
    versionId: text("versionId").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.draftKey, table.versionId] }),
    foreignKey({
      columns: [table.userId, table.draftKey],
      foreignColumns: [draft.userId, draft.key],
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.userId, table.versionId],
      foreignColumns: [strategyVersion.userId, strategyVersion.id],
    }),
  ],
);

export const progress = sqliteTable(
  "progress",
  {
    userId: new ForeignColumn("userId", () => user.id).column(),
    key: text("key").notNull(),
    schemaVersion: integer("schemaVersion").notNull(),
    payloadJson: text("payloadJson").notNull(),
    savedAt: new TimestampColumn("savedAt").column(),
    contentHash: text("contentHash").notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.key] })],
);
