import { DatabaseFailed } from "../problems/database-failed";
import { BatchResults } from "./batch-results";
import { Changes } from "./changes";
import type { Query } from "./query";

export class SqlGateway {
  constructor(private readonly connection: D1Database) {}

  async all<Row>(request: Query): Promise<Row[]> {
    const { results } = await this.guarded(() => this.statement(request).all<Row>());
    return results;
  }

  async first<Row>(request: Query): Promise<Row | undefined> {
    const row = await this.guarded(() => this.statement(request).first<Row>());
    return row ?? undefined;
  }

  async run(request: Query): Promise<Changes> {
    const result = await this.guarded(() => this.statement(request).run());
    return this.changesOf(result);
  }

  async batch(requests: readonly Query[]): Promise<BatchResults> {
    const results = await this.guarded(() => this.connection.batch(this.statements(requests)));
    return new BatchResults(results.map((result) => this.changesOf(result)));
  }

  private changesOf(result: D1Result): Changes {
    const { meta } = result;
    return new Changes(meta.changes);
  }

  private statements(requests: readonly Query[]): D1PreparedStatement[] {
    return requests.map((item) => this.statement(item));
  }

  private statement(request: Query): D1PreparedStatement {
    const prepared = this.connection.prepare(request.sql());
    return prepared.bind(...request.values());
  }

  private async guarded<Result>(operation: () => Promise<Result>): Promise<Result> {
    try {
      return await operation();
    } catch (error) {
      throw new DatabaseFailed(error);
    }
  }
}
