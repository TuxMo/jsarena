import { FailureLog } from "../logging/failure-log";
import type { Logger } from "../logging/logger";
import { SystemIdSource } from "../platform/id-source";
import { FailureMapper } from "../problems/failure-mapper";

export class FailureReporter {
  private static readonly NON_ERROR_THROWN = "non-error value thrown";

  constructor(
    private readonly failures: FailureMapper,
    private readonly log: FailureLog,
  ) {}

  static standard(logger: Logger): FailureReporter {
    const log = new FailureLog(logger, new SystemIdSource());
    return new FailureReporter(FailureMapper.internal(), log);
  }

  respond(thrown: unknown, route: string): Response {
    const error =
      thrown instanceof Error ? thrown : new TypeError(FailureReporter.NON_ERROR_THROWN);
    const failure = this.failures.map(error);
    this.log.record({ route, status: failure.status, error });
    return failure.toResponse();
  }
}
