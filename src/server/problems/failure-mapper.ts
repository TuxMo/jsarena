import { AccessProblem, type ProblemCode } from "../../core/problems/code";
import { ApiError } from "./api-error";
import { DomainRefusals } from "./domain-refusals";
export interface FailureTranslator {
  refusalFor(failure: unknown): ApiError | undefined;
}
export class FailureMapper {
  private constructor(
    private readonly translator: FailureTranslator,
    private readonly fallback: ProblemCode,
  ) {}
  static internal(): FailureMapper {
    return new FailureMapper(new DomainRefusals(), AccessProblem.INTERNAL);
  }
  static storing(code: ProblemCode): FailureMapper {
    return new FailureMapper(new DomainRefusals(), code);
  }
  async around<Value>(work: () => Promise<Value>): Promise<Value> {
    try {
      return await work();
    } catch (failure) {
      throw this.map(failure);
    }
  }
  map(failure: unknown): ApiError {
    const refusal = this.translator.refusalFor(failure) ?? failure;
    return refusal instanceof ApiError ? refusal : ApiError.of(this.fallback);
  }
}
