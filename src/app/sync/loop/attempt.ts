import type { Chain } from "../../../core/storage/sync/chain";
import type { SyncReport } from "./report";

type Task = () => Promise<void>;
export interface Reaction {
  succeeded(): void;
  failed(): void;
}
export class SyncAttempt {
  readonly #report: SyncReport;
  readonly #chain: Chain;
  constructor(report: SyncReport, chain: Chain) {
    this.#report = report;
    this.#chain = chain;
  }
  run(task: Task, reaction: Reaction): Promise<void> {
    return this.#chain.run(() => this.#guarded(task, reaction));
  }
  offline(): void {
    this.#report.offline();
  }
  async #guarded(task: Task, reaction: Reaction): Promise<void> {
    if (!this.#report.online()) {
      return this.#report.offline();
    }
    this.#report.syncing();
    await task().then(
      () => this.#succeeded(reaction),
      () => this.#failed(reaction),
    );
  }
  #succeeded(reaction: Reaction): void {
    reaction.succeeded();
    this.#report.synced();
  }
  #failed(reaction: Reaction): void {
    if (!this.#report.online()) {
      this.#report.offline();
      return;
    }
    this.#report.failed();
    reaction.failed();
  }
}
