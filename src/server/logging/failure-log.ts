import type { IdSource } from "../platform/id-source";
import type { Logger } from "./logger";
export type RequestFailure = {
  route: string;
  status: number;
  error: Error;
};
export class FailureLog {
  private static readonly MESSAGE = "request failed";
  constructor(
    private readonly logger: Logger,
    private readonly ids: IdSource,
  ) {}
  record({ route, status, error }: RequestFailure): void {
    const requestId = this.ids.newId();
    const { name: errorClass } = error.constructor;
    const entry = { requestId, route, status, errorClass, err: error };
    this.logger.error(entry, FailureLog.MESSAGE);
  }
}
