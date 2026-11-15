import { type ProblemCode, ReplayProblem } from "../problems/code";

export class ReplayRejected extends Error {
  constructor(readonly code: ProblemCode) {
    super(code.name);
  }

  isExpiry(): boolean {
    return this.code.equals(ReplayProblem.EXPIRED);
  }
}
