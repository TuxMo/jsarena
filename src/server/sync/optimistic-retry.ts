import type { ProblemCode } from "../../core/problems/code";
import { LostRace } from "../db/lost-race";
import { ApiError } from "../problems/api-error";

export class OptimisticRetry {
  private static readonly ATTEMPTS = 3;

  constructor(private readonly conflict: ProblemCode) {}

  run<Outcome>(attempt: () => Promise<Outcome>): Promise<Outcome> {
    return this.tryWith(attempt, OptimisticRetry.ATTEMPTS);
  }

  private async tryWith<Outcome>(
    attempt: () => Promise<Outcome>,
    remaining: number,
  ): Promise<Outcome> {
    try {
      return await attempt();
    } catch (failure) {
      return this.retry(failure, attempt, remaining - 1);
    }
  }

  private retry<Outcome>(
    failure: unknown,
    attempt: () => Promise<Outcome>,
    remaining: number,
  ): Promise<Outcome> {
    if (!(failure instanceof LostRace)) {
      throw failure;
    }
    if (remaining < 1) {
      throw ApiError.of(this.conflict);
    }
    return this.tryWith(attempt, remaining);
  }
}
