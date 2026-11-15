import type { DecisionResult } from "../contracts/decision";
import type { PlayerView } from "../contracts/view";
export class MessageType<Name extends string = string> {
  static readonly READY = new MessageType("ready");
  static readonly FAILED = new MessageType("failed");
  static readonly RUN = new MessageType("run");
  static readonly RESULT = new MessageType("result");
  private constructor(readonly name: Name) {}
  equals(other: MessageType): boolean {
    return this.name === other.name;
  }
}
export class EntryPoint {
  static readonly DECIDE = new EntryPoint("decide");
  private constructor(readonly name: string) {}
  equals(other: EntryPoint): boolean {
    return this.name === other.name;
  }
}
export type RunRequest = { readonly source: string; readonly view: PlayerView };
export interface SourceSandbox {
  decide(request: RunRequest): Promise<DecisionResult>;
  cancel(): void;
  dispose(): void;
}
export type ReadyMessage = { readonly type: typeof MessageType.READY.name };
export type RunMessage = {
  readonly type: typeof MessageType.RUN.name;
  readonly runId: string;
  readonly request: RunRequest;
};
export type ResultMessage = {
  readonly type: typeof MessageType.RESULT.name;
  readonly runId: string;
  readonly result: DecisionResult;
};
export type FailedMessage = { readonly type: typeof MessageType.FAILED.name };
export type SandboxMessage = ReadyMessage | FailedMessage | ResultMessage;
