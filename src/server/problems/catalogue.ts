import type { ProblemCode } from "../../core/problems/code";
import { AccessProblems } from "./access-problems";
import { ChallengeProblems } from "./challenge-problems";
import { Problem } from "./problem";
import { PublishProblems } from "./publish-problems";
export class ProblemCatalogue {
  static readonly STANDARD = new ProblemCatalogue([
    ...new AccessProblems().problems(),
    ...new PublishProblems().problems(),
    ...new ChallengeProblems().problems(),
  ]);
  private constructor(private readonly problems: readonly Problem[]) {}
  statusOf(code: ProblemCode): number {
    return this.problemFor(code).statusCode();
  }
  problemFor(code: ProblemCode): Problem {
    return this.problems.find((problem) => problem.answers(code)) ?? Problem.unprocessable(code);
  }
}
