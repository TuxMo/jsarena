import type { MatchResult } from "../store/match-result";
import type { ReplayAdmission } from "./admission";
import type { ReplayRequest } from "./request";
import type { ReplaySettlement } from "./settlement";

export class ReplayService {
  constructor(
    private readonly admission: ReplayAdmission,
    private readonly settlement: ReplaySettlement,
  ) {}

  async accept(request: ReplayRequest): Promise<MatchResult> {
    const attempt = await this.admission.admit(request);
    return this.settlement.settle(attempt);
  }
}
