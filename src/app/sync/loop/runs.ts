import type { Reaction, SyncAttempt } from "./attempt";
export interface SyncJob {
  push(): Promise<void>;
  pull(): Promise<void>;
}

export class SyncRuns {
  readonly #job: SyncJob;
  readonly #attempt: SyncAttempt;
  constructor(job: SyncJob, attempt: SyncAttempt) {
    this.#job = job;
    this.#attempt = attempt;
  }
  cycle(reaction: Reaction): Promise<void> {
    return this.#attempt.run(() => this.#pullThenPush(), reaction);
  }
  push(reaction: Reaction): Promise<void> {
    return this.#attempt.run(() => this.#job.push(), reaction);
  }
  offline(): void {
    this.#attempt.offline();
  }
  async #pullThenPush(): Promise<void> {
    await this.#job.pull();
    await this.#job.push();
  }
}
