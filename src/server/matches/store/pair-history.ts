import { and, eq, gt } from "drizzle-orm";
import type { PairKey, RankedMatchTime } from "../../../core/rating/pair-limit";
import type { Database } from "../../db/database";
import { rankedMatch } from "../../db/schema";

export class PairHistory {
  constructor(private readonly database: Database) {}

  async recent(pairKey: PairKey, since: number): Promise<RankedMatchTime[]> {
    const recent = gt(rankedMatch.submittedAt, new Date(since));
    const ours = and(eq(rankedMatch.pairKey, pairKey.value()), recent);
    const rows = await this.database
      .select({ submittedAt: rankedMatch.submittedAt })
      .from(rankedMatch)
      .where(ours);
    return rows.map(({ submittedAt }) => ({ pairKey, submittedAt: submittedAt.getTime() }));
  }
}
