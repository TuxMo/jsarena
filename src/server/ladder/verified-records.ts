import { and, eq, exists } from "drizzle-orm";
import type { Database } from "../db/database";
import { publishedItem, rankedMatch, ratingLedger } from "../db/schema";

export class VerifiedRecords {
  constructor(private readonly database: Database) {}

  clause() {
    return exists(this.rows());
  }

  private rows() {
    return this.database
      .select({ matchId: ratingLedger.matchId })
      .from(ratingLedger)
      .innerJoin(rankedMatch, eq(rankedMatch.id, ratingLedger.matchId))
      .where(this.matchesCurrentRevision());
  }

  private matchesCurrentRevision() {
    return and(
      eq(ratingLedger.itemId, publishedItem.id),
      eq(ratingLedger.revision, publishedItem.currentRevision),
      eq(ratingLedger.voided, false),
      eq(rankedMatch.verification, "verified"),
    );
  }
}
