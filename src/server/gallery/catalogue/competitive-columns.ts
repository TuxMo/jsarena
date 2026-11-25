import { sql } from "drizzle-orm";
import { publishedItem, rankedMatch, ratingLedger } from "../../db/schema";

export class CompetitiveColumns {
  constructor(
    private readonly itemId = publishedItem.id,
    private readonly revision = publishedItem.currentRevision,
  ) {}

  selection() {
    return { verifiedMatches: this.matches(), verifiedWins: this.wins() };
  }

  matches() {
    const statement = sql`(SELECT COUNT(*) FROM ${ratingLedger} INNER JOIN ${rankedMatch} ON ${rankedMatch.id} = ${ratingLedger.matchId} WHERE ${ratingLedger.itemId} = ${this.itemId} AND ${ratingLedger.revision} = ${this.revision} AND ${ratingLedger.voided} = 0 AND ${rankedMatch.verification} = 'verified')`;
    return statement.mapWith(Number);
  }

  wins() {
    const statement = sql`(SELECT COUNT(*) FROM ${ratingLedger} INNER JOIN ${rankedMatch} ON ${rankedMatch.id} = ${ratingLedger.matchId} WHERE ${ratingLedger.itemId} = ${this.itemId} AND ${ratingLedger.revision} = ${this.revision} AND ${ratingLedger.voided} = 0 AND ${rankedMatch.verification} = 'verified' AND ((${rankedMatch.winner} = 'challenger' AND ${rankedMatch.challengerItemId} = ${this.itemId}) OR (${rankedMatch.winner} = 'opponent' AND ${rankedMatch.opponentItemId} = ${this.itemId})))`;
    return statement.mapWith(Number);
  }
}
