import type { ApiClient } from "../api/client";
import type { Endpoint } from "../api/endpoint";
import type { Outcome } from "../api/outcome";
import type { Latest } from "./latest";
import { Failed, Pending, Ready, type Remote } from "./remote";

export class RemoteLoading<Value> {
  constructor(
    private readonly client: ApiClient,
    private readonly endpoint: Endpoint<Value>,
  ) {}
  start(latest: Latest, show: (remote: Remote<Value>) => void): void {
    show(Pending.WAITING);
    latest.guard(this.client.call(this.endpoint), (outcome) => show(this.remoteOf(outcome)));
  }
  private remoteOf(outcome: Outcome<Value>): Remote<Value> {
    return outcome.fold<Remote<Value>>(
      (value) => new Ready(value),
      (failure) => new Failed(failure),
    );
  }
}
