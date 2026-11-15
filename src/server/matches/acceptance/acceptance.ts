import type { SlidingWindow } from "../../../core/limits/sliding-window";
import { BatchResults } from "../../db/batch-results";
import { Changes } from "../../db/changes";
import type { Query } from "../../db/query";
import type { AcceptedMatch } from "./accepted-match";
import { MatchInsert } from "./match-insert";
import { SettlementStatements } from "./settlement-statements";

export class Acceptance {
  constructor(
    private readonly client: D1Database,
    private readonly window: SlidingWindow,
  ) {}

  async run(match: AcceptedMatch): Promise<boolean> {
    const insert = new MatchInsert(match, this.window).query();
    const queries = [insert, ...new SettlementStatements(match).queries()];
    const results = await this.batch(queries);
    const inserted = results.first();
    return inserted.isOne();
  }

  private async batch(queries: readonly Query[]): Promise<BatchResults> {
    const results = await this.client.batch(queries.map((query) => this.prepared(query)));
    return new BatchResults(results.map((result) => this.changesOf(result)));
  }

  private changesOf(result: D1Result): Changes {
    const { meta } = result;
    return new Changes(meta.changes);
  }

  private prepared(query: Query): D1PreparedStatement {
    const prepared = this.client.prepare(query.sql());
    return prepared.bind(...query.values());
  }
}
