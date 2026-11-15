import type { AccountId } from "../../../core/identity/account-id";
import { DraftKey } from "../../../core/versions/draft-key";
import { Query } from "../../db/query";
import type { DraftChange } from "./commit";

export class DraftWrites {
  private static readonly INSERT =
    "INSERT OR IGNORE INTO draft (userId, key, schemaVersion, kind, revision, forkItemId, forkRevision, updatedAt) VALUES (?, ?, ?, ?, 0, ?, ?, ?)";
  private static readonly BUMP =
    "UPDATE draft SET schemaVersion = ?, forkItemId = ?, forkRevision = ?, updatedAt = ?, revision = revision + 1 WHERE userId = ? AND key = ? AND revision = ?";

  constructor(
    private readonly owner: AccountId,
    private readonly change: DraftChange,
  ) {}

  insert(): Query {
    const { key, schemaVersion } = this.change.merged;
    const kind = DraftKey.parse(key).kind();
    const owner = this.owner.value();
    const values = [owner, key, schemaVersion, kind, ...this.fork(), this.change.now];
    return Query.of(DraftWrites.INSERT, ...values);
  }

  bump(): Query {
    const { merged, revision, now } = this.change;
    const values = [merged.schemaVersion, ...this.fork(), now, this.owner.value(), merged.key];
    return Query.of(DraftWrites.BUMP, ...values, revision);
  }

  private fork(): [string | null, number | null] {
    const { forkSource } = this.change.merged;
    return [forkSource?.itemId ?? null, forkSource?.revision ?? null];
  }
}
