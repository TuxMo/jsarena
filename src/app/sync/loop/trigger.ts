import type { Cancel } from "../timing/ports";
import { Slot } from "../timing/slot";
export class Trigger<Task> {
  readonly #start: (task: Task) => Cancel;
  readonly #slot = new Slot();
  constructor(start: (task: Task) => Cancel) {
    this.#start = start;
  }
  arm(task: Task): void {
    this.#slot.hold(this.#start(task));
  }
  isArmed(): boolean {
    return this.#slot.isHeld();
  }
  disarm(): void {
    this.#slot.forget();
  }
  cancel(): void {
    this.#slot.release();
  }
}
