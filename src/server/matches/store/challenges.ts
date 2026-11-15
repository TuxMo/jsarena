import { and, eq } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import type { RankedChallenge } from "../../../core/ranked/challenge";
import { ChallengeLabel } from "../../../core/ranked/challenge-status";
import type { Database } from "../../db/database";
import { Rows } from "../../db/rows";
import { challenge, rateEvent } from "../../db/schema";
import { ChallengeRow, type IssuedChallenge } from "./challenge-row";
import { StoredChallenge } from "./stored-challenge";

export class Challenges {
  constructor(private readonly database: Database) {}

  async open(issued: IssuedChallenge): Promise<void> {
    const row = new ChallengeRow(issued);
    await this.database.batch([
      this.database.insert(challenge).values(row.values()),
      this.database.insert(rateEvent).values(row.eventValues()),
    ]);
  }

  async issuedTo(challengeId: string, caller: AccountId): Promise<RankedChallenge | undefined> {
    const issuer = eq(challenge.challengerId, caller.value());
    const ours = and(eq(challenge.id, challengeId), issuer);
    const rows = await this.database.select().from(challenge).where(ours);
    const found = new Rows(rows).firstOrNone();
    return found === undefined ? undefined : new StoredChallenge(found).restore();
  }

  async expire(challengeId: string): Promise<void> {
    const open = and(eq(challenge.id, challengeId), eq(challenge.state, ChallengeLabel.OPEN.name));
    await this.database.update(challenge).set({ state: ChallengeLabel.EXPIRED.name }).where(open);
  }
}
