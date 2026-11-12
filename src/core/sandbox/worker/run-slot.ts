import type { DecisionResult } from "../../contracts/decision";

type Run = {
  readonly runId: string;
  readonly resolve: (result: DecisionResult) => void;
  readonly reject: (error: Error) => void;
  timer?: ReturnType<typeof setTimeout>;
};

export type OpenRun = { readonly runId: string; readonly result: Promise<DecisionResult> };

export class RunSlot {
  readonly #deadlineMilliseconds: number;
  #current: Run | undefined;

  constructor(deadlineMilliseconds: number) {
    this.#deadlineMilliseconds = deadlineMilliseconds;
  }

  open(): OpenRun {
    if (this.busy()) {
      throw new Error("A decision is already running");
    }
    const runId = crypto.randomUUID();
    const result = new Promise<DecisionResult>((resolve, reject) => {
      this.#current = { runId, resolve, reject };
    });
    return { runId, result };
  }

  busy(): boolean {
    return this.#current !== undefined;
  }

  isCurrent(runId: string): boolean {
    return this.#current?.runId === runId;
  }

  arm(onExpire: (milliseconds: number) => void): void {
    const run = this.#current as Run;
    const milliseconds = this.#deadlineMilliseconds;
    run.timer = setTimeout(() => onExpire(milliseconds), milliseconds);
  }

  resolve(runId: string, result: DecisionResult): void {
    if (this.isCurrent(runId)) {
      this.#take()?.resolve(result);
    }
  }

  reject(error: Error): void {
    this.#take()?.reject(error);
  }

  #take(): Run | undefined {
    const run = this.#current;
    clearTimeout(run?.timer);
    this.#current = undefined;
    return run;
  }
}
