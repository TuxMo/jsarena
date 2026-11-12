import { type DecisionResult, DIAGNOSTIC_KINDS } from "../../contracts/decision";
import { faultResult } from "../fault";
import { MESSAGE_TYPES, type RunRequest, type SourceSandbox } from "../protocol";
import { WorkerLink } from "./link";
import { RunSlot } from "./run-slot";

export type SandboxTiming = {
  readonly startupMilliseconds: number;
  readonly deadlineMilliseconds: number;
};

export const DEFAULT_TIMING: SandboxTiming = {
  startupMilliseconds: 15_000,
  deadlineMilliseconds: 250,
};

export class RunCancelledError extends Error {
  constructor() {
    super("The run was stopped");
    this.name = "RunCancelledError";
  }
}

export class SandboxClient implements SourceSandbox {
  readonly #runs: RunSlot;
  readonly #link: WorkerLink;

  constructor(createWorker: () => Worker, timing: SandboxTiming = DEFAULT_TIMING) {
    this.#runs = new RunSlot(timing.deadlineMilliseconds);
    this.#link = new WorkerLink({
      createWorker,
      startupMilliseconds: timing.startupMilliseconds,
      onResult: ({ runId, result }) => this.#runs.resolve(runId, result),
    });
  }

  async decide(request: RunRequest): Promise<DecisionResult> {
    const { runId, result } = this.#runs.open();
    void this.#start(runId, request);
    return result;
  }

  cancel(): void {
    if (this.#runs.busy()) {
      this.#runs.reject(new RunCancelledError());
      this.#link.restart();
    }
  }

  dispose(): void {
    this.#link.terminate();
    this.#runs.reject(new RunCancelledError());
  }

  async #start(runId: string, request: RunRequest): Promise<void> {
    const ready = await this.#link.ready();
    if (this.#runs.isCurrent(runId)) {
      this.#proceed(runId, request, ready);
    }
  }

  #proceed(runId: string, request: RunRequest, ready: boolean): void {
    if (!ready) {
      this.#settle(runId, this.#link.unavailable());
      return;
    }
    this.#runs.arm((milliseconds) => this.#settle(runId, timedOut(milliseconds)));
    this.#link.send({ type: MESSAGE_TYPES.run, runId, request });
  }

  #settle(runId: string, result: DecisionResult): void {
    this.#runs.resolve(runId, result);
    this.#link.restart();
  }
}

function timedOut(milliseconds: number): DecisionResult {
  return faultResult(DIAGNOSTIC_KINDS.timeout, String(milliseconds));
}
