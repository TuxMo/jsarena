import type { SlidingWindow } from "../../../core/limits/sliding-window";
import { ChallengeLabel } from "../../../core/ranked/challenge-status";
import { VerificationState } from "../../../core/ranked/verification";
import { Query } from "../../db/query";
import type { AcceptedMatch } from "./accepted-match";

export class MatchInsert {
  private static readonly SQL = `
INSERT INTO ranked_match (id, challengeId, seed, challengerId, opponentId, challengerItemId,
  challengerRevision, opponentItemId, opponentRevision, pairKey, engineVersion, replayJson,
  winner, verification, submittedAt)
SELECT ?1, challenge.id, challenge.seed, challenge.challengerId,
  (SELECT ownerId FROM published_item WHERE id = challenge.opponentItemId),
  challenge.challengerItemId, challenge.challengerRevision, challenge.opponentItemId,
  challenge.opponentRevision, challenge.pairKey, ?2, ?3, ?4, ?5, ?6
FROM challenge
WHERE challenge.id = ?7
  AND challenge.state = ?8
  AND challenge.expiresAt > ?6
  AND EXISTS (SELECT 1 FROM published_item
    WHERE id = challenge.challengerItemId AND currentRevision = challenge.challengerRevision)
  AND EXISTS (SELECT 1 FROM published_item
    WHERE id = challenge.opponentItemId AND currentRevision = challenge.opponentRevision)
  AND (SELECT COUNT(*) FROM ranked_match
    WHERE pairKey = challenge.pairKey AND submittedAt > ?9) < ?10`;

  constructor(
    private readonly match: AcceptedMatch,
    private readonly window: SlidingWindow,
  ) {}

  query(): Query {
    const { matchId, engineVersion, replayJson, winner, acceptedAt, challengeId } = this.match;
    return Query.of(
      MatchInsert.SQL,
      matchId,
      String(engineVersion),
      replayJson,
      winner,
      VerificationState.SUBMITTED.name,
      acceptedAt,
      challengeId,
      ChallengeLabel.OPEN.name,
      this.window.opensAt(acceptedAt),
      this.window.capacity(),
    );
  }
}
