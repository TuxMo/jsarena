import { Duration } from "../../../core/limits/duration";
import type { Cancel, Timers } from "./ports";

export class Backoff {
  private static readonly BASE = Duration.milliseconds(1000);
  private static readonly CAP = Duration.minutes(5);
  readonly #timers: Timers;
  #failures = 0;

  constructor(timers: Timers) {
    this.#timers = timers;
  }

  wait(task: () => void): Cancel {
    const delay = this.#delayMilliseconds();
    this.#failures += 1;
    return this.#timers.after(delay, task);
  }

  reset(): void {
    this.#failures = 0;
  }

  #delayMilliseconds(): number {
    const grown = Backoff.BASE.times(2 ** this.#failures);
    return Math.min(grown.milliseconds(), Backoff.CAP.milliseconds());
  }
}
