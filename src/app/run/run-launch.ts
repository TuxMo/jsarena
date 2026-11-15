import { RunCancelledError } from "../../core/sandbox/worker/client";
import type { RunChannel } from "./run-channel";
import { Failed, Finished, Running, type RunState, Stopped } from "./run-state";

export type RunTask<Result> = (report: (progress: string) => void) => Promise<Result>;

export class RunLaunch<Result> {
  constructor(
    private readonly runtimes: { cancel(): void },
    private readonly channel: RunChannel<Result>,
  ) {}
  start(task: RunTask<Result>, startingText: string): void {
    const set = this.channel.gated();
    set(new Running(startingText));
    const running = task((progress) => set(new Running(progress)));
    void running.then(
      (result) => set(new Finished(result)),
      (error: unknown) => set(this.failure(error)),
    );
  }
  stop(): void {
    this.runtimes.cancel();
  }
  private failure(error: unknown): RunState<never> {
    return error instanceof RunCancelledError ? new Stopped() : new Failed();
  }
}
