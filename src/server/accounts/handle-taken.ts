import { AccessProblem } from "../../core/problems/code";
export class HandleTaken extends Error {
  constructor(cause: unknown) {
    super(AccessProblem.HANDLE_TAKEN.name, { cause });
  }
}
