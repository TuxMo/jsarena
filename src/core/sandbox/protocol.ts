import type { DecisionResult } from "../contracts/decision";
import type { PlayerView } from "../contracts/view";

export const MESSAGE_TYPES = {
  ready: "ready",
  failed: "failed",
  run: "run",
  result: "result",
} as const;

export type RunRequest = { readonly source: string; readonly view: PlayerView };

export type SourceSandbox = {
  decide(request: RunRequest): Promise<DecisionResult>;
  cancel(): void;
  dispose(): void;
};

export type ReadyMessage = { readonly type: typeof MESSAGE_TYPES.ready };

export type RunMessage = {
  readonly type: typeof MESSAGE_TYPES.run;
  readonly runId: string;
  readonly request: RunRequest;
};

export type ResultMessage = {
  readonly type: typeof MESSAGE_TYPES.result;
  readonly runId: string;
  readonly result: DecisionResult;
};

export type FailedMessage = { readonly type: typeof MESSAGE_TYPES.failed };

export type SandboxMessage = ReadyMessage | FailedMessage | ResultMessage;
