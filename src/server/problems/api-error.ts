import type { ProblemCode } from "../../core/problems/code";
import { ProblemCatalogue } from "./catalogue";
export class ApiError extends Error {
  constructor(
    readonly status: number,
    code: string,
    readonly retryAfterSeconds?: number | undefined,
  ) {
    super(code);
  }
  static of(code: ProblemCode, retryAfterSeconds?: number): ApiError {
    const problem = ProblemCatalogue.STANDARD.problemFor(code);
    return new ApiError(problem.statusCode(), problem.codeName(), retryAfterSeconds);
  }
  get code(): string {
    return this.message;
  }
  toResponse() {
    const { code, retryAfterSeconds } = this;
    const detail = retryAfterSeconds === undefined ? { code } : { code, retryAfterSeconds };
    return Response.json({ error: detail }, { status: this.status });
  }
}
