import { AccessProblem } from "@src/core/problems/code";
import { Problem } from "@src/server/problems/problem";
import { HttpStatus } from "@src/server/problems/status";
import { describe, expect, it } from "vitest";

const problem = new Problem(AccessProblem.RATE_LIMITED, HttpStatus.TOO_MANY_REQUESTS);
describe("Problem", () => {
  it("answers its code name and status number", () => {
    expect([problem.codeName(), problem.statusCode()]).toEqual(["rate.limited", 429]);
  });
  it("answers whether it is the problem for a code", () => {
    expect([
      problem.answers(AccessProblem.RATE_LIMITED),
      problem.answers(AccessProblem.NOT_FOUND),
    ]).toEqual([true, false]);
  });
  it("builds an unprocessable problem for a code", () => {
    const unprocessable = Problem.unprocessable(AccessProblem.NOT_FOUND);
    expect([unprocessable.codeName(), unprocessable.statusCode()]).toEqual(["not-found", 422]);
  });
});
