import { desc, sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  unique,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { ChallengeLabels } from "../../../core/ranked/challenge-status";
import { MatchVerifications } from "../../../core/ranked/verification";
import { Rating } from "../../../core/rating/rating";
import { Lifecycles, Moderations, Visibilities } from "../../../core/visibility/facts";
import { TakedownActions } from "../../../core/visibility/moderation-state";
import { ReportKinds } from "../../../core/visibility/report-kind";
import { user } from "./auth";
import {
  CounterColumn,
  FlagColumn,
  ForeignColumn,
  TimestampColumn,
  VocabularyColumn,
} from "./columns";

export const publishedItem = sqliteTable(
  "published_item",
  {
    id: text("id").primaryKey(),
    ownerId: new ForeignColumn("ownerId", () => user.id).column(),
    displayName: text("displayName").notNull(),
    displayNameKey: text("displayNameKey").notNull(),
    description: text("description").notNull(),
    appearanceJson: text("appearanceJson").notNull(),
    visibility: text("visibility", {
      enum: new VocabularyColumn(Visibilities.ALL.names()).values(),
    }).notNull(),
    lifecycle: text("lifecycle", {
      enum: new VocabularyColumn(Lifecycles.ALL.names()).values(),
    }).notNull(),
    moderation: text("moderation", {
      enum: new VocabularyColumn(Moderations.ALL.names()).values(),
    }).notNull(),
    moderationReason: text("moderationReason"),
    currentRevision: integer("currentRevision").notNull(),
    createdAt: new TimestampColumn("createdAt").column(),
    updatedAt: new TimestampColumn("updatedAt").column(),
  },
  (table) => [
    index("published_item_created_at_id").on(table.createdAt, table.id),
    index("published_item_owner").on(table.ownerId),
    uniqueIndex("published_item_owner_name").on(table.ownerId, table.displayNameKey),
    check("published_item_visibility_known", sql`${table.visibility} IN ('public', 'private')`),
    check("published_item_lifecycle_known", sql`${table.lifecycle} IN ('active', 'unpublished')`),
    check(
      "published_item_moderation_known",
      sql`${table.moderation} IN ('visible', 'hidden', 'taken_down')`,
    ),
  ],
);

export const publishedRevision = sqliteTable(
  "published_revision",
  {
    itemId: new ForeignColumn("itemId", () => publishedItem.id).column(),
    number: integer("number").notNull(),
    language: text("language").notNull(),
    source: text("source").notNull(),
    sourceHash: text("sourceHash").notNull(),
    forkItemId: text("forkItemId"),
    forkRevision: integer("forkRevision"),
    rating: new CounterColumn("rating", Rating.START.value()).column(),
    publishedAt: new TimestampColumn("publishedAt").column(),
  },
  (table) => [
    primaryKey({ columns: [table.itemId, table.number] }),
    index("published_revision_rating_item").on(desc(table.rating), table.itemId),
    check(
      "published_revision_fork_pair",
      sql`(${table.forkItemId} IS NULL) = (${table.forkRevision} IS NULL)`,
    ),
  ],
);

export const sourceOwner = sqliteTable(
  "source_owner",
  {
    language: text("language").notNull(),
    sourceHash: text("sourceHash").notNull(),
    ownerId: new ForeignColumn("ownerId", () => user.id).column(),
  },
  (table) => [
    primaryKey({ columns: [table.language, table.sourceHash] }),
    unique("source_owner_language_hash_owner").on(table.language, table.sourceHash, table.ownerId),
  ],
);

export const sourceClaim = sqliteTable(
  "source_claim",
  {
    language: text("language").notNull(),
    sourceHash: text("sourceHash").notNull(),
    ownerId: text("ownerId").notNull(),
    itemId: text("itemId").notNull(),
    revision: integer("revision").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.itemId, table.revision] }),
    foreignKey({
      columns: [table.language, table.sourceHash, table.ownerId],
      foreignColumns: [sourceOwner.language, sourceOwner.sourceHash, sourceOwner.ownerId],
    }),
    foreignKey({
      columns: [table.itemId, table.revision],
      foreignColumns: [publishedRevision.itemId, publishedRevision.number],
    }).onDelete("cascade"),
  ],
);

export const challenge = sqliteTable(
  "challenge",
  {
    id: text("id").primaryKey(),
    seed: integer("seed").notNull(),
    challengerId: new ForeignColumn("challengerId", () => user.id).column(),
    challengerItemId: text("challengerItemId").notNull(),
    challengerRevision: integer("challengerRevision").notNull(),
    opponentItemId: text("opponentItemId").notNull(),
    opponentRevision: integer("opponentRevision").notNull(),
    pairKey: text("pairKey").notNull(),
    state: text("state", {
      enum: new VocabularyColumn(ChallengeLabels.ALL.names()).values(),
    }).notNull(),
    createdAt: new TimestampColumn("createdAt").column(),
    expiresAt: new TimestampColumn("expiresAt").column(),
  },
  (table) => [
    unique("challenge_seed_unique").on(table.seed),
    foreignKey({
      columns: [table.challengerItemId, table.challengerRevision],
      foreignColumns: [publishedRevision.itemId, publishedRevision.number],
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.opponentItemId, table.opponentRevision],
      foreignColumns: [publishedRevision.itemId, publishedRevision.number],
    }).onDelete("cascade"),
    check("challenge_state_known", sql`${table.state} IN ('open', 'accepted', 'expired')`),
  ],
);

export const rankedMatch = sqliteTable(
  "ranked_match",
  {
    id: text("id").primaryKey(),
    challengeId: text("challengeId").references(() => challenge.id, { onDelete: "set null" }),
    seed: integer("seed").notNull(),
    challengerId: new ForeignColumn("challengerId", () => user.id).column(),
    opponentId: text("opponentId").references(() => user.id, { onDelete: "set null" }),
    challengerItemId: text("challengerItemId").notNull(),
    challengerRevision: integer("challengerRevision").notNull(),
    opponentItemId: text("opponentItemId"),
    opponentRevision: integer("opponentRevision"),
    pairKey: text("pairKey").notNull(),
    engineVersion: text("engineVersion").notNull(),
    replayJson: text("replayJson").notNull(),
    winner: text("winner").notNull(),
    verification: text("verification", {
      enum: new VocabularyColumn(MatchVerifications.ALL.names()).values(),
    }).notNull(),
    recheckMarked: new FlagColumn("recheckMarked").column(),
    attempts: new CounterColumn("attempts", 0).column(),
    submittedAt: new TimestampColumn("submittedAt").column(),
  },
  (table) => [
    unique("ranked_match_challenge_unique").on(table.challengeId),
    unique("ranked_match_seed_unique").on(table.seed),
    index("ranked_match_pair_submitted").on(table.pairKey, table.submittedAt),
    check(
      "ranked_match_verification_known",
      sql`${table.verification} IN ('submitted', 'verified', 'voided')`,
    ),
  ],
);

export const ratingLedger = sqliteTable(
  "rating_ledger",
  {
    matchId: new ForeignColumn("matchId", () => rankedMatch.id).column(),
    itemId: text("itemId").notNull(),
    revision: integer("revision").notNull(),
    before: integer("before").notNull(),
    delta: integer("delta").notNull(),
    voided: new FlagColumn("voided").column(),
  },
  (table) => [primaryKey({ columns: [table.matchId, table.itemId, table.revision] })],
);

export const report = sqliteTable(
  "report",
  {
    id: text("id").primaryKey(),
    reporterId: new ForeignColumn("reporterId", () => user.id).column(),
    targetKind: text("targetKind", {
      enum: new VocabularyColumn(ReportKinds.ALL.names()).values(),
    }).notNull(),
    targetId: text("targetId").notNull(),
    reasonCode: text("reasonCode").notNull(),
    createdAt: new TimestampColumn("createdAt").column(),
  },
  (table) => [
    unique("report_reporter_target_unique").on(table.reporterId, table.targetKind, table.targetId),
    check("report_target_kind_known", sql`${table.targetKind} IN ('item', 'handle')`),
  ],
);

export const takedown = sqliteTable(
  "takedown",
  {
    id: text("id").primaryKey(),
    publishedId: text("publishedId").notNull(),
    at: new TimestampColumn("at").column(),
    reasonCode: text("reasonCode").notNull(),
    action: text("action", {
      enum: new VocabularyColumn(TakedownActions.ALL.names()).values(),
    }).notNull(),
  },
  (table) => [check("takedown_action_known", sql`${table.action} IN ('takedown', 'restore')`)],
);
