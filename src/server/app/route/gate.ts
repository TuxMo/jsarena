import { AccessProblem, type ProblemCode, ShapeProblem } from "../../../core/problems/code";
import type { Shape } from "../../../core/shape/shape";
import { ApiError } from "../../problems/api-error";
export interface Rejection {
  errorFor(code: ProblemCode): ApiError;
}
export class InputRejection implements Rejection {
  errorFor(code: ProblemCode): ApiError {
    const isOversize = code.equals(ShapeProblem.TOO_LARGE);
    return ApiError.of(isOversize ? ShapeProblem.TOO_LARGE : ShapeProblem.INVALID);
  }
}
export class ResponseRejection implements Rejection {
  errorFor(): ApiError {
    return ApiError.of(AccessProblem.INTERNAL);
  }
}
export class ShapeGate<Value> {
  constructor(
    private readonly shape: Shape<Value>,
    private readonly rejection: Rejection,
  ) {}
  accept(candidate: unknown): Value {
    const result = this.shape.parse(candidate);
    if (!result.isAccepted()) {
      throw this.rejection.errorFor(result.code());
    }
    return result.value();
  }
}
