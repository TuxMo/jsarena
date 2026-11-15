import { Backoff } from "./backoff";
import type { Timers } from "./ports";
import { Slot } from "./slot";
export class Retrier {
  readonly #backoff: Backoff;
  readonly #slot = new Slot();
  constructor(timers: Timers) {
    this.#backoff = new Backoff(timers);
  }
  isWaiting(): boolean {
    return this.#slot.isHeld();
  }
  retry(task: () => void): void {
    this.#slot.hold(this.#backoff.wait(() => this.#fire(task)));
  }
  reset(): void {
    this.#backoff.reset();
    this.#slot.release();
  }
  #fire(task: () => void): void {
    this.#slot.forget();
    task();
  }
}
