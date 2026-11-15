import { AccessProblem } from "../../../core/problems/code";
import { ApiError } from "../../problems/api-error";
import type { Acceptance } from "../acceptance/acceptance";
import type { AcceptedMatch } from "../acceptance/accepted-match";
import type { Attempt } from "./attempt";
import type { ReplayGate } from "./gate";

export class ReplayCommit {
  constructor(
    private readonly acceptance: Acceptance,
    private readonly gate: ReplayGate,
  ) {}

  async commit(match: AcceptedMatch, attempt: Attempt): Promise<void> {
    if (await this.acceptance.run(match)) {
      return;
    }
    await this.gate.assertAcceptable(attempt);
    throw ApiError.of(AccessProblem.INTERNAL);
  }
}
