import type { AccountId } from "../../../core/identity/account-id";
import { Query } from "../../db/query";
import type { DraftChange } from "./commit";

export class GuardedStatements {
  private static readonly LINK =
    "INSERT OR IGNORE INTO draft_version (userId, draftKey, versionId) SELECT ?, ?, ? WHERE (SELECT revision FROM draft WHERE userId = ? AND key = ?) = ?";
  private static readonly UNLINK =
    "DELETE FROM draft_version WHERE userId = ? AND draftKey = ? AND versionId = ? AND (SELECT revision FROM draft WHERE userId = ? AND key = ?) = ?";
  private static readonly PRUNE =
    "DELETE FROM strategy_version WHERE userId = ? AND id = ? AND NOT EXISTS (SELECT 1 FROM draft_version WHERE userId = ? AND versionId = ?) AND (SELECT revision FROM draft WHERE userId = ? AND key = ?) = ?";

  constructor(
    private readonly owner: AccountId,
    private readonly change: DraftChange,
  ) {}

  links(): Query[] {
    const { key, versionIds } = this.merged();
    return versionIds.map((id) => this.guarded(GuardedStatements.LINK, key, id));
  }

  unlinks(): Query[] {
    const { key } = this.merged();
    return this.dropped().map((id) => this.guarded(GuardedStatements.UNLINK, key, id));
  }

  prunes(): Query[] {
    const owner = this.owner.value();
    return this.dropped().map((id) => this.pruning(owner, id));
  }
  private merged() {
    const { merged } = this.change;
    return merged;
  }
  private dropped(): readonly string[] {
    const { dropped } = this.change;
    return dropped;
  }

  private pruning(owner: string, id: string): Query {
    return this.guardedBy(GuardedStatements.PRUNE, owner, id, owner, id);
  }

  private guarded(sql: string, key: string, id: string): Query {
    return this.guardedBy(sql, this.owner.value(), key, id);
  }

  private guardedBy(sql: string, ...values: readonly unknown[]): Query {
    const { merged, revision } = this.change;
    return Query.of(sql, ...values, this.owner.value(), merged.key, revision);
  }
}
