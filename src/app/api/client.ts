import type { Endpoint } from "./endpoint";
import { FailedRequest } from "./failed-request";
import { type Outcome, Refused } from "./outcome";
import type { Fetcher } from "./transport";
export interface SessionState {
  require(): void;
}
export class ApiClient {
  constructor(
    private readonly session: SessionState,
    private readonly fetcher: Fetcher,
  ) {}
  async call<Value>(endpoint: Endpoint<Value>): Promise<Outcome<Value>> {
    try {
      endpoint.admit(this.session);
      return await endpoint.send(this.fetcher);
    } catch (error) {
      return this.refusal(error);
    }
  }
  private refusal(error: unknown): Refused {
    if (error instanceof FailedRequest) {
      return new Refused(error.failure);
    }
    throw error;
  }
}
