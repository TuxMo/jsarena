import type { Attempt } from "./attempt";
import type { ReplayAttempts } from "./attempts";
import type { ReplayGate } from "./gate";
import type { ReplayRequest } from "./request";

export class ReplayAdmission {
  constructor(
    private readonly attempts: ReplayAttempts,
    private readonly gate: ReplayGate,
  ) {}

  async admit(request: ReplayRequest): Promise<Attempt> {
    const attempt = await this.attempts.attemptFor(request);
    await this.gate.assertAcceptable(attempt);
    return attempt;
  }
}
