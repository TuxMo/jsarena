import { type DecisionResult, DIAGNOSTIC_KINDS } from "../../contracts/decision";
import { faultResult } from "../fault";
import { MESSAGE_TYPES, type RunMessage, type RunRequest, type SandboxMessage } from "../protocol";

const ENTRY_POINT = "decide";

export type SandboxPort = {
  postMessage(message: SandboxMessage): void;
  addEventListener(type: "message", listener: (event: MessageEvent<RunMessage>) => void): void;
};

export type SourceRunner = { run(request: RunRequest): DecisionResult };

export async function serveSandbox(
  port: SandboxPort,
  createRunner: () => Promise<SourceRunner>,
): Promise<void> {
  try {
    listen(port, await createRunner());
  } catch {
    port.postMessage({ type: MESSAGE_TYPES.failed });
  }
}

function listen(port: SandboxPort, runner: SourceRunner): void {
  port.addEventListener("message", ({ data }) => {
    port.postMessage({
      type: MESSAGE_TYPES.result,
      runId: data.runId,
      result: answer(runner, data.request),
    });
  });
  port.postMessage({ type: MESSAGE_TYPES.ready });
}

function answer(runner: SourceRunner, request: RunRequest): DecisionResult {
  try {
    return runner.run(request);
  } catch {
    return faultResult(DIAGNOSTIC_KINDS.invalidResponse, ENTRY_POINT);
  }
}
