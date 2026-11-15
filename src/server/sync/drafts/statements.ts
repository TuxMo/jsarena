import type { AccountId } from "../../../core/identity/account-id";
import { Query } from "../../db/query";

export class DraftStatements {
  private static readonly COLUMNS = "key, schemaVersion, revision, forkItemId, forkRevision";
  private static readonly FIND_ONE =
    `SELECT ${DraftStatements.COLUMNS} FROM draft WHERE userId = ? AND key = ?`;
  private static readonly PAGE =
    `SELECT ${DraftStatements.COLUMNS} FROM draft WHERE userId = ? AND key >= ? ORDER BY key LIMIT ?`;
  private static readonly LINKS =
    "SELECT dv.draftKey AS draftKey, dv.versionId AS versionId FROM draft_version dv JOIN strategy_version sv ON sv.userId = dv.userId AND sv.id = dv.versionId WHERE dv.userId = ? AND dv.draftKey IN (SELECT value FROM json_each(?)) ORDER BY sv.savedAt DESC, sv.contentHash DESC, sv.id DESC";

  constructor(private readonly owner: AccountId) {}

  find(key: string): Query {
    return Query.of(DraftStatements.FIND_ONE, this.owner.value(), key);
  }

  page(cursor: string | undefined, limit: number): Query {
    return Query.of(DraftStatements.PAGE, this.owner.value(), cursor ?? "", limit);
  }

  links(keys: readonly string[]): Query {
    return Query.of(DraftStatements.LINKS, this.owner.value(), JSON.stringify(keys));
  }
}
