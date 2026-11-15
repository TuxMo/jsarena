import type { AccountId } from "../../../core/identity/account-id";
import type { StrategyVersion } from "../../../core/versions/version";
import { Query } from "../../db/query";
import { VersionRow } from "./row";

export class VersionStatements {
  private static readonly COLUMNS = "id, language, source, metadataJson, contentHash, savedAt";
  private static readonly FIND_ONE =
    `SELECT ${VersionStatements.COLUMNS} FROM strategy_version WHERE userId = ? AND id = ?`;
  private static readonly FIND_MANY =
    `SELECT ${VersionStatements.COLUMNS} FROM strategy_version WHERE userId = ? AND id IN (SELECT value FROM json_each(?))`;
  private static readonly INSERT_ONE =
    "INSERT OR IGNORE INTO strategy_version (userId, id, language, source, metadataJson, contentHash, savedAt) VALUES (?, ?, ?, ?, ?, ?, ?)";

  constructor(private readonly owner: AccountId) {}

  find(id: string): Query {
    return Query.of(VersionStatements.FIND_ONE, this.owner.value(), id);
  }

  findMany(ids: readonly string[]): Query {
    return Query.of(VersionStatements.FIND_MANY, this.owner.value(), JSON.stringify(ids));
  }

  insert(version: StrategyVersion): Query {
    const values = VersionRow.from(version).values();
    return Query.of(VersionStatements.INSERT_ONE, this.owner.value(), ...values);
  }
}
