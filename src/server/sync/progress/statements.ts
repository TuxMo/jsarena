import type { AccountId } from "../../../core/identity/account-id";
import { Query } from "../../db/query";
import { ProgressRow, type StoredProgress } from "./row";

export class ProgressStatements {
  private static readonly COLUMNS = "key, schemaVersion, payloadJson, savedAt, contentHash";
  private static readonly FIND_ONE =
    `SELECT ${ProgressStatements.COLUMNS} FROM progress WHERE userId = ? AND key = ?`;
  private static readonly PAGE =
    `SELECT ${ProgressStatements.COLUMNS} FROM progress WHERE userId = ? AND key >= ? ORDER BY key LIMIT ?`;
  private static readonly INSERT =
    "INSERT OR IGNORE INTO progress (userId, key, schemaVersion, payloadJson, savedAt, contentHash) VALUES (?, ?, ?, ?, ?, ?)";
  private static readonly REPLACE =
    "UPDATE progress SET schemaVersion = ?, payloadJson = ?, savedAt = ?, contentHash = ? WHERE userId = ? AND key = ? AND savedAt = ? AND contentHash = ?";

  constructor(private readonly owner: AccountId) {}

  find(key: string): Query {
    return Query.of(ProgressStatements.FIND_ONE, this.owner.value(), key);
  }

  page(cursor: string | undefined, limit: number): Query {
    return Query.of(ProgressStatements.PAGE, this.owner.value(), cursor ?? "", limit);
  }

  insert(entry: StoredProgress): Query {
    const values = ProgressRow.from(entry).values();
    return Query.of(ProgressStatements.INSERT, this.owner.value(), ...values);
  }

  replace(entry: StoredProgress, previous: StoredProgress): Query {
    const [key, ...current] = ProgressRow.from(entry).values();
    const { savedAt, contentHash } = previous;
    const values = [...current, this.owner.value(), key, savedAt, contentHash];
    return Query.of(ProgressStatements.REPLACE, ...values);
  }
}
