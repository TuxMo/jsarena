import type { AccountId } from "../../../core/identity/account-id";
import type { StrategyVersion } from "../../../core/versions/version";
import type { SqlGateway } from "../../db/sql-gateway";
import { type VersionData, VersionRow } from "./row";
import { VersionStatements } from "./statements";

export class VersionRepository {
  constructor(private readonly database: SqlGateway) {}

  async find(owner: AccountId, id: string): Promise<StrategyVersion | undefined> {
    const row = await this.database.first<VersionData>(new VersionStatements(owner).find(id));
    return row && new VersionRow(row).stored();
  }

  async findMany(owner: AccountId, ids: readonly string[]): Promise<StrategyVersion[]> {
    const request = new VersionStatements(owner).findMany(ids);
    const rows = await this.database.all<VersionData>(request);
    return rows.map((row) => new VersionRow(row).stored());
  }

  async insert(owner: AccountId, version: StrategyVersion): Promise<void> {
    const changes = await this.database.run(new VersionStatements(owner).insert(version));
    changes.assertWon();
  }
}
