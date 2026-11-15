import { and, eq } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import type { Database } from "../../db/database";
import { Rows } from "../../db/rows";
import { rankedMatch, ratingLedger } from "../../db/schema";
import type { MatchResult } from "./match-result";

export class MatchResults {
  private static readonly FIELDS = {
    matchId: rankedMatch.id,
    verification: rankedMatch.verification,
    winner: rankedMatch.winner,
    engineVersion: rankedMatch.engineVersion,
    challengerDelta: ratingLedger.delta,
  };
  private static readonly CHALLENGER_LEDGER = and(
    eq(ratingLedger.matchId, rankedMatch.id),
    eq(ratingLedger.itemId, rankedMatch.challengerItemId),
    eq(ratingLedger.revision, rankedMatch.challengerRevision),
  );

  constructor(private readonly database: Database) {}

  async find(matchId: string, caller: AccountId): Promise<MatchResult> {
    const issuer = eq(rankedMatch.challengerId, caller.value());
    const ours = and(eq(rankedMatch.id, matchId), issuer);
    const rows = await this.database
      .select(MatchResults.FIELDS)
      .from(rankedMatch)
      .innerJoin(ratingLedger, MatchResults.CHALLENGER_LEDGER)
      .where(ours);
    const found = new Rows(rows).first();
    return { ...found, engineVersion: Number(found.engineVersion) };
  }
}
