import type { ProblemCode } from "../problems/code";
export class IdentityRejected extends Error {
  constructor(readonly code: ProblemCode) {
    super(code.name);
  }
}
