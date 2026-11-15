import { ChallengeLabel } from "../../../core/ranked/challenge-status";
import { Query } from "../../db/query";
import type { AcceptedMatch, Settlement } from "./accepted-match";

export class SettlementStatements {
  private static readonly LEDGER_ROW = `
INSERT INTO rating_ledger (matchId, itemId, revision, before, delta, voided)
SELECT ?1, itemId, number, rating, ?4, 0 FROM published_revision
WHERE itemId = ?2 AND number = ?3
  AND EXISTS (SELECT 1 FROM ranked_match WHERE id = ?1)`;
  private static readonly ADJUST_RATING = `
UPDATE published_revision SET rating = rating + ?4
WHERE itemId = ?2 AND number = ?3
  AND EXISTS (SELECT 1 FROM ranked_match WHERE id = ?1)`;
  private static readonly ACCEPT_CHALLENGE = `
UPDATE challenge SET state = ?3
WHERE id = ?2 AND EXISTS (SELECT 1 FROM ranked_match WHERE id = ?1)`;

  constructor(private readonly match: AcceptedMatch) {}

  queries(): Query[] {
    const sides = [this.match.challenger, this.match.opponent];
    const ledger = sides.map((side) => this.forSide(SettlementStatements.LEDGER_ROW, side));
    const ratings = sides.map((side) => this.forSide(SettlementStatements.ADJUST_RATING, side));
    return [...ledger, ...ratings, this.acceptChallenge()];
  }

  private forSide(sql: string, side: Settlement): Query {
    const { itemId, revision, delta } = side;
    return Query.of(sql, this.match.matchId, itemId, revision, delta);
  }

  private acceptChallenge(): Query {
    const { matchId, challengeId } = this.match;
    return Query.of(
      SettlementStatements.ACCEPT_CHALLENGE,
      matchId,
      challengeId,
      ChallengeLabel.ACCEPTED.name,
    );
  }
}
