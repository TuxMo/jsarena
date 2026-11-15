import { AccessProblem, ShapeProblem } from "../../core/problems/code";
import { Problem, type ProblemFamily } from "./problem";
import { HttpStatus } from "./status";
export class AccessProblems implements ProblemFamily {
  problems(): readonly Problem[] {
    return [...this.shape(), ...this.session(), ...this.account()];
  }
  private shape(): Problem[] {
    return [
      new Problem(ShapeProblem.INVALID, HttpStatus.BAD_REQUEST),
      new Problem(ShapeProblem.TOO_LARGE, HttpStatus.PAYLOAD_TOO_LARGE),
    ];
  }
  private session(): Problem[] {
    return [
      new Problem(AccessProblem.AUTH_REQUIRED, HttpStatus.UNAUTHORIZED),
      new Problem(AccessProblem.ORIGIN_REFUSED, HttpStatus.FORBIDDEN),
      new Problem(AccessProblem.OWNER_REFUSED, HttpStatus.UNAUTHORIZED),
      new Problem(AccessProblem.NOT_FOUND, HttpStatus.NOT_FOUND),
      new Problem(AccessProblem.INTERNAL, HttpStatus.INTERNAL),
      new Problem(AccessProblem.DATABASE_FAILED, HttpStatus.INTERNAL),
      new Problem(AccessProblem.DELETION_FAILED, HttpStatus.INTERNAL),
    ];
  }
  private account(): Problem[] {
    return [
      new Problem(AccessProblem.HANDLE_REQUIRED, HttpStatus.FORBIDDEN),
      new Problem(AccessProblem.HANDLE_TAKEN, HttpStatus.UNPROCESSABLE),
      new Problem(AccessProblem.RATE_LIMITED, HttpStatus.TOO_MANY_REQUESTS),
      new Problem(AccessProblem.ACCOUNT_UNAVAILABLE, HttpStatus.FORBIDDEN),
    ];
  }
}
