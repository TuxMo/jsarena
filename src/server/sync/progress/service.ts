import type { AccountId } from "../../../core/identity/account-id";
import { SyncProblem } from "../../../core/problems/code";
import { ProgressEntry } from "../../../core/versions/progress-entry";
import { OptimisticRetry } from "../optimistic-retry";
import type { ProgressPage } from "./page";
import type { ProgressRepository } from "./repository";
import type { StoredProgress } from "./row";

export class ProgressService {
  private static readonly RETRY = new OptimisticRetry(SyncProblem.PROGRESS_CONFLICT);

  constructor(private readonly entries: ProgressRepository) {}

  page(owner: AccountId, cursor: string | undefined): Promise<ProgressPage> {
    return this.entries.page(owner, cursor);
  }

  put(owner: AccountId, incoming: StoredProgress): Promise<StoredProgress> {
    return ProgressService.RETRY.run(() => this.attempt(owner, incoming));
  }

  private async attempt(owner: AccountId, incoming: StoredProgress) {
    const stored = await this.entries.find(owner, incoming.key);
    return stored === undefined
      ? this.create(owner, incoming)
      : this.update(owner, incoming, stored);
  }

  private async create(owner: AccountId, incoming: StoredProgress) {
    await this.entries.insert(owner, incoming);
    return incoming;
  }

  private async update(owner: AccountId, incoming: StoredProgress, stored: StoredProgress) {
    const current = new ProgressEntry(stored);
    if (current.merge(new ProgressEntry(incoming)) === current) {
      return stored;
    }
    await this.entries.replace(owner, incoming, stored);
    return incoming;
  }
}
