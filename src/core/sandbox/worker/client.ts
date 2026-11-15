import { type DecisionResult, DiagnosticKind } from "../../contracts/decision";
import { Fault } from "../fault";
import { MessageType, type RunRequest, type SourceSandbox } from "../protocol";
import { type WorkerFactory, WorkerLink } from "./link";
import { RunSlot } from "./run-slot";
import { SandboxTiming } from "./timing";
export class RunCancelledError extends Error {
  constructor() {
    super("The run was stopped");
    this.name = "RunCancelledError";
  }
}
export class SandboxClient implements SourceSandbox {
  readonly #runs: RunSlot;
  readonly #link: WorkerLink;
  constructor(workers: WorkerFactory, timing: SandboxTiming = SandboxTiming.DEFAULT) {
    const { startupMilliseconds, deadlineMilliseconds } = timing.values();
    this.#runs = new RunSlot(deadlineMilliseconds);
    this.#link = new WorkerLink({
      workers,
      startupMilliseconds,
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
    this.#runs.arm((milliseconds) => this.#settle(runId, this.#timedOut(milliseconds)));
    this.#link.send({ type: MessageType.RUN.name, runId, request });
  }
  #settle(runId: string, result: DecisionResult): void {
    this.#runs.resolve(runId, result);
    this.#link.restart();
  }
  #timedOut(milliseconds: number): DecisionResult {
    return Fault.of(DiagnosticKind.TIMEOUT.name, String(milliseconds)).toResult();
  }
}
