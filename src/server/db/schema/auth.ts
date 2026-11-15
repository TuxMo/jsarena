import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { ForeignColumn, TimestampColumn, UniqueColumn } from "./columns";

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: new UniqueColumn("email").column(),
  emailVerified: integer("emailVerified", { mode: "boolean" }).notNull(),
  image: text("image"),
  createdAt: new TimestampColumn("createdAt").column(),
  updatedAt: new TimestampColumn("updatedAt").column(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: new TimestampColumn("expiresAt").column(),
  token: new UniqueColumn("token").column(),
  createdAt: new TimestampColumn("createdAt").column(),
  updatedAt: new TimestampColumn("updatedAt").column(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: new ForeignColumn("userId", () => user.id).column(),
});

export const account = sqliteTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("accountId").notNull(),
    providerId: text("providerId").notNull(),
    userId: new ForeignColumn("userId", () => user.id).column(),
    accessToken: text("accessToken"),
    refreshToken: text("refreshToken"),
    idToken: text("idToken"),
    accessTokenExpiresAt: integer("accessTokenExpiresAt", { mode: "timestamp_ms" }),
    refreshTokenExpiresAt: integer("refreshTokenExpiresAt", { mode: "timestamp_ms" }),
    scope: text("scope"),
    password: text("password"),
    createdAt: new TimestampColumn("createdAt").column(),
    updatedAt: new TimestampColumn("updatedAt").column(),
  },
  (table) => [uniqueIndex("account_provider_subject").on(table.providerId, table.accountId)],
);

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: new TimestampColumn("expiresAt").column(),
  createdAt: new TimestampColumn("createdAt").column(),
  updatedAt: new TimestampColumn("updatedAt").column(),
});
export const rateLimit = sqliteTable("rateLimit", {
  id: text("id").primaryKey(),
  key: text("key").notNull(),
  count: integer("count").notNull(),
  lastRequest: integer("lastRequest").notNull(),
});
