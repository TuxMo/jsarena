import type { Reaction } from "./attempt";
import type { Delays } from "./delays";
import type { SyncRuns } from "./runs";
export class SyncCadence implements Reaction {
  readonly #runs: SyncRuns;
  readonly #delays: Delays;
  constructor(runs: SyncRuns, delays: Delays) {
    this.#runs = runs;
    this.#delays = delays;
  }
  cycle(): Promise<void> {
    return this.#runs.cycle(this);
  }
  changed(): void {
    this.#delays.changed(() => this.#pushDue());
  }
  tick(): void {
    this.#delays.unlessRetrying(() => this.#retry());
  }
  connectionChanged(online: boolean): void {
    if (online) {
      this.#delays.soon(() => this.#retry());
      return;
    }
    this.#delays.reset();
    this.#runs.offline();
  }
  cancel(): void {
    this.#delays.cancel();
  }
  succeeded(): void {
    this.#delays.reset();
  }
  failed(): void {
    this.#delays.retryLater(() => this.#retry());
  }
  #pushDue(): void {
    this.#delays.due();
    void this.#runs.push(this);
  }
  #retry(): void {
    this.#delays.due();
    void this.cycle();
  }
}
