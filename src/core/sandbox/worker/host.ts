import { type DecisionResult, DiagnosticKind } from "../../contracts/decision";
import { Fault } from "../fault";
import {
  EntryPoint,
  MessageType,
  type RunMessage,
  type RunRequest,
  type SandboxMessage,
} from "../protocol";
export interface SandboxPort {
  postMessage(message: SandboxMessage): void;
  addEventListener(type: "message", listener: (event: MessageEvent<RunMessage>) => void): void;
}
export interface SourceRunner {
  run(request: RunRequest): DecisionResult;
}
export class SandboxHost {
  constructor(private readonly port: SandboxPort) {}
  async serve(createRunner: () => Promise<SourceRunner>): Promise<void> {
    try {
      this.listen(await createRunner());
    } catch {
      this.port.postMessage({ type: MessageType.FAILED.name });
    }
  }
  private listen(runner: SourceRunner): void {
    this.port.addEventListener("message", ({ data }) => this.reply(runner, data));
    this.port.postMessage({ type: MessageType.READY.name });
  }
  private reply(runner: SourceRunner, message: RunMessage): void {
    const result = this.answer(runner, message.request);
    this.port.postMessage({ type: MessageType.RESULT.name, runId: message.runId, result });
  }
  private answer(runner: SourceRunner, request: RunRequest): DecisionResult {
    try {
      return runner.run(request);
    } catch {
      return Fault.of(DiagnosticKind.INVALID_RESPONSE.name, EntryPoint.DECIDE.name).toResult();
    }
  }
}
