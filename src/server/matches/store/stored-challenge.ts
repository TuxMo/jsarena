import { RankedChallenge } from "../../../core/ranked/challenge";
import { StoredChallengeStatus } from "../../../core/ranked/challenge-status";
import { PinnedRevision } from "../../../core/ranked/pinned-revision";
import type { challenge } from "../../db/schema";

type ChallengeColumns = typeof challenge.$inferSelect;

export class StoredChallenge {
  constructor(private readonly columns: ChallengeColumns) {}

  restore(): RankedChallenge {
    const { id, challengerId, seed, expiresAt } = this.columns;
    const terms = { id, challengerId, seed, expiresAt: expiresAt.getTime(), pinned: this.pinned() };
    return new RankedChallenge(terms, new StoredChallengeStatus(this.columns.state).status());
  }

  private pinned() {
    const { challengerItemId, challengerRevision, opponentItemId, opponentRevision } = this.columns;
    return {
      challenger: new PinnedRevision(challengerItemId, challengerRevision),
      opponent: new PinnedRevision(opponentItemId, opponentRevision),
    };
  }
}
