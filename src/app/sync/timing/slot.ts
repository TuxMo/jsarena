import type { Cancel } from "./ports";

export class Slot {
  #cancel: Cancel | undefined;

  hold(cancel: Cancel): void {
    this.release();
    this.#cancel = cancel;
  }

  isHeld(): boolean {
    return this.#cancel !== undefined;
  }

  forget(): void {
    this.#cancel = undefined;
  }

  release(): void {
    this.#cancel?.();
    this.forget();
  }
}
