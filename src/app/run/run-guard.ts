import type { RunState } from "./run-state";
import { Idle } from "./run-state";

export class RunGuard {
  #state: RunState<unknown> = Idle.AT_REST;
  constructor(private readonly runtimes: { cancel(): void }) {}
  observe(state: RunState<unknown>): void {
    this.#state = state;
  }
  watch(): () => void {
    return () => this.#stopIfRunning();
  }
  #stopIfRunning(): void {
    if (this.#state.isRunning()) {
      this.runtimes.cancel();
    }
  }
}
