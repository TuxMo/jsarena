import { AccessProblem } from "@src/core/problems/code";
import { ApiError } from "@src/server/problems/api-error";
import { describe, expect, it } from "vitest";

describe("ApiError.of", () => {
  it("builds an api error with the code and status the catalogue declares", () => {
    const error = ApiError.of(AccessProblem.RATE_LIMITED);
    expect(error).toBeInstanceOf(ApiError);
    expect([error.status, error.code, error.retryAfterSeconds]).toEqual([
      429,
      "rate.limited",
      undefined,
    ]);
  });
  it("carries the retry-after seconds into the error", () => {
    expect(ApiError.of(AccessProblem.RATE_LIMITED, 42).retryAfterSeconds).toBe(42);
  });
});
describe("ApiError.toResponse", () => {
  it("answers the status and an error body with the code", async () => {
    const response = ApiError.of(AccessProblem.NOT_FOUND).toResponse();
    expect([response.status, await response.json()]).toEqual([
      404,
      { error: { code: "not-found" } },
    ]);
  });
  it("adds the retry-after seconds to the error body", async () => {
    const response = ApiError.of(AccessProblem.RATE_LIMITED, 7).toResponse();
    expect(await response.json()).toEqual({
      error: { code: "rate.limited", retryAfterSeconds: 7 },
    });
  });
});
