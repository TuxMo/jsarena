import { AccountId } from "../../../core/identity/account-id";
import type { RankedChallenge } from "../../../core/ranked/challenge";
import { RatePolicy } from "../../rate/policy";
import { RateEventRow } from "../../rate/row";

export type IssuedChallenge = {
  readonly challenge: RankedChallenge;
  readonly pairKey: string;
  readonly createdAt: number;
};

export class ChallengeRow {
  constructor(private readonly issued: IssuedChallenge) {}

  values() {
    const { challenge, pairKey, createdAt } = this.issued;
    const record = challenge.record();
    const { challenger, opponent } = record.pinned;
    return {
      id: record.id,
      seed: record.seed,
      challengerId: record.challengerId,
      challengerItemId: challenger.itemId,
      challengerRevision: challenger.revision,
      opponentItemId: opponent.itemId,
      opponentRevision: opponent.revision,
      pairKey,
      state: record.state,
      createdAt: new Date(createdAt),
      expiresAt: new Date(record.expiresAt),
    };
  }

  eventValues() {
    const { challenge, createdAt } = this.issued;
    const { id, challengerId } = challenge.record();
    const row = new RateEventRow(AccountId.parse(challengerId), RatePolicy.CHALLENGE);
    return row.values(id, createdAt);
  }
}
