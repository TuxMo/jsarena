import type { RunLaunch, RunTask } from "./run-launch";
import type { RunState } from "./run-state";

export class RunControls<Result> {
  constructor(
    private readonly state: RunState<Result>,
    private readonly launch: RunLaunch<Result>,
  ) {}
  isRunning(): boolean {
    return this.state.isRunning();
  }
  status(): string {
    return this.state.status();
  }
  result(): Result | undefined {
    return this.state.result();
  }
  start(task: RunTask<Result>, startingText: string): void {
    this.launch.start(task, startingText);
  }
  stop(): void {
    this.launch.stop();
  }
}
