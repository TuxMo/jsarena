import { Duration } from "../../../core/limits/duration";
import type { Timers } from "../timing/ports";
import { Retrier } from "../timing/retrier";
import { Trigger } from "./trigger";

type Task = () => void;
export class Delays {
  private static readonly PUSH_DELAY = Duration.milliseconds(1000);

  readonly #push: Trigger<Task>;
  readonly #retrier: Retrier;
  constructor(push: Trigger<Task>, retrier: Retrier) {
    this.#push = push;
    this.#retrier = retrier;
  }
  static over(timers: Timers): Delays {
    const push = new Trigger((task: Task) => timers.after(Delays.PUSH_DELAY.milliseconds(), task));
    return new Delays(push, new Retrier(timers));
  }
  changed(task: Task): void {
    if (!this.#push.isArmed() && !this.#retrier.isWaiting()) {
      this.#push.arm(task);
    }
  }
  soon(task: Task): void {
    this.#push.arm(task);
  }
  due(): void {
    this.#push.disarm();
  }
  unlessRetrying(task: Task): void {
    if (!this.#retrier.isWaiting()) {
      task();
    }
  }
  retryLater(task: Task): void {
    this.#retrier.retry(task);
  }
  reset(): void {
    this.#retrier.reset();
  }
  cancel(): void {
    this.#push.cancel();
    this.#retrier.reset();
  }
}
