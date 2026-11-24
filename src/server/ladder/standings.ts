import { asc, eq } from "drizzle-orm";
import type { AccountId } from "../../core/identity/account-id";
import type { Database } from "../db/database";
import { LadderMembers } from "./members";
import { Ranking } from "./ranking";
import { LadderRanks } from "./ranks";

export class LadderStandings {
  constructor(private readonly database: Database) {}

  async ranksOf(account: AccountId): Promise<LadderRanks> {
    const ranking = this.ranking();
    const rows = await this.database
      .select({ itemId: ranking.itemId, rank: ranking.rank })
      .from(ranking)
      .where(eq(ranking.ownerId, account.value()));
    return new LadderRanks(rows);
  }

  standingsOf(account: AccountId) {
    const ranking = this.ranking();
    const { displayName, rating, rank } = ranking;
    return this.database
      .select({ displayName, rating, rank })
      .from(ranking)
      .where(eq(ranking.ownerId, account.value()))
      .orderBy(asc(ranking.rank));
  }

  private ranking() {
    return new Ranking(this.database, new LadderMembers(this.database).clause()).subquery();
  }
}
