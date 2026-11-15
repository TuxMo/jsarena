import { RateLimited } from "@src/core/limits/rate-limited";
import { RetryAfter } from "@src/core/limits/retry-after";
import { ReplayProblem } from "@src/core/problems/code";
import { DuplicateSource, NoChange } from "@src/core/publish/refusals";
import { ReplayRejected } from "@src/core/ranked/replay-rejected";
import { HandleTaken } from "@src/server/accounts/handle-taken";
import { PairLimited } from "@src/server/matches/pair-limited";
import type { ApiError } from "@src/server/problems/api-error";
import { DomainRefusals } from "@src/server/problems/domain-refusals";
import { PayloadTooLargeError } from "@src/server/security/body-ceiling";
import { describe, expect, it } from "vitest";

const refusals = new DomainRefusals();
const shape = (error: ApiError | undefined) => {
  const { status, code, retryAfterSeconds } = error as ApiError;
  return { status, code, retryAfterSeconds };
};
describe("DomainRefusals.refusalFor", () => {
  it.each([
    [
      "replay with an unissued seed",
      new ReplayRejected(ReplayProblem.SEED_INVALID),
      403,
      "seed.invalid",
    ],
    ["replay with a used seed", new ReplayRejected(ReplayProblem.SEED_USED), 409, "seed.used"],
    [
      "replay of an expired challenge",
      new ReplayRejected(ReplayProblem.EXPIRED),
      410,
      "challenge.expired",
    ],
    [
      "replay of other revisions",
      new ReplayRejected(ReplayProblem.MISMATCH),
      409,
      "revision.mismatch",
    ],
    [
      "replay of a superseded revision",
      new ReplayRejected(ReplayProblem.SUPERSEDED),
      409,
      "revision.superseded",
    ],
    ["taken handle", new HandleTaken(new Error("UNIQUE")), 422, "handle.taken"],
    ["duplicate source", new DuplicateSource(), 409, "publish.duplicate"],
    ["unchanged source", new NoChange(), 409, "publish.no-change"],
    ["oversized body", new PayloadTooLargeError(), 413, "payload.too-large"],
  ])("answers a %s with status %i and code %s", (_label, failure, status, code) => {
    expect(shape(refusals.refusalFor(failure))).toEqual({
      status,
      code,
      retryAfterSeconds: undefined,
    });
  });
  it("answers an unprocessable problem for a replay rejection it has no status for", () => {
    const stranger = { name: "replay.other", equals: () => false };
    expect(shape(refusals.refusalFor(new ReplayRejected(stranger)))).toEqual({
      status: 422,
      code: "replay.other",
      retryAfterSeconds: undefined,
    });
  });
  it("answers a rate limit with the rate.limited problem and the wait", () => {
    const limited = new RateLimited(RetryAfter.fromWait(7_000, 60_000));
    expect(shape(refusals.refusalFor(limited))).toEqual({
      status: 429,
      code: "rate.limited",
      retryAfterSeconds: 7,
    });
  });
  it("answers a pair limit with the pair.limit problem and the wait", () => {
    const limited = new PairLimited(new RateLimited(RetryAfter.fromWait(9_000, 60_000)));
    expect(shape(refusals.refusalFor(limited))).toEqual({
      status: 429,
      code: "pair.limit",
      retryAfterSeconds: 9,
    });
  });
  it("has no answer for a failure it does not know", () => {
    expect(refusals.refusalFor(new Error("broken"))).toBeUndefined();
  });
});
