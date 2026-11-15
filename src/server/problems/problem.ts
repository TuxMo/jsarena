import type { ProblemCode } from "../../core/problems/code";
import { HttpStatus } from "./status";
export interface ProblemFamily {
  problems(): readonly Problem[];
}
export class Problem {
  constructor(
    private readonly code: ProblemCode,
    private readonly status: HttpStatus,
  ) {}
  static unprocessable(code: ProblemCode): Problem {
    return new Problem(code, HttpStatus.UNPROCESSABLE);
  }
  answers(code: ProblemCode): boolean {
    return this.code.equals(code);
  }
  codeName(): string {
    return this.code.name;
  }
  statusCode(): number {
    return this.status.code();
  }
}
