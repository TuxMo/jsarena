import { AccessProblem } from "../../core/problems/code";
import { ApiError } from "./api-error";
import { ProblemCatalogue } from "./catalogue";
export class DatabaseFailed extends ApiError {
  constructor(cause: unknown) {
    super(
      ProblemCatalogue.STANDARD.statusOf(AccessProblem.DATABASE_FAILED),
      AccessProblem.DATABASE_FAILED.name,
    );
    this.cause = cause;
  }
}
