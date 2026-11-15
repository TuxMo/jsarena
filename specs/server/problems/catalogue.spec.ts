import {
  AccessProblem,
  ChallengeProblem,
  PublishProblem,
  ReplayProblem,
  ShapeProblem,
  SyncProblem,
} from "@src/core/problems/code";
import { ProblemCatalogue } from "@src/server/problems/catalogue";
import { describe, expect, it } from "vitest";

describe("ProblemCatalogue", () => {
  it.each([
    [AccessProblem.HANDLE_REQUIRED, 403],
    [AccessProblem.NOT_FOUND, 404],
    [ChallengeProblem.NOT_PUBLIC, 403],
    [ChallengeProblem.NOT_ON_LADDER, 409],
    [ChallengeProblem.SELF_CHALLENGE, 403],
    [AccessProblem.ACCOUNT_UNAVAILABLE, 403],
    [ChallengeProblem.PAIR_LIMIT, 429],
    [ChallengeProblem.REPLAY_INVALID, 400],
    [AccessProblem.RATE_LIMITED, 429],
    [ReplayProblem.SEED_INVALID, 403],
    [ReplayProblem.SEED_USED, 409],
    [ReplayProblem.EXPIRED, 410],
    [ReplayProblem.MISMATCH, 409],
    [ReplayProblem.SUPERSEDED, 409],
  ])("maps %j to HTTP status %i", (code, status) => {
    expect(ProblemCatalogue.STANDARD.problemFor(code).statusCode()).toBe(status);
  });
  it.each([
    [AccessProblem.AUTH_REQUIRED, "auth.required", 401],
    [AccessProblem.ORIGIN_REFUSED, "origin.refused", 403],
    [AccessProblem.OWNER_REFUSED, "owner.refused", 401],
    [AccessProblem.INTERNAL, "internal", 500],
    [ShapeProblem.INVALID, "shape.invalid", 400],
    [ShapeProblem.TOO_LARGE, "payload.too-large", 413],
    [AccessProblem.DATABASE_FAILED, "db.failed", 500],
    [AccessProblem.DELETION_FAILED, "deletion.failed", 500],
    [AccessProblem.HANDLE_TAKEN, "handle.taken", 422],
    [PublishProblem.VISIBILITY_UNSUPPORTED, "visibility.unsupported", 422],
    [PublishProblem.CAP_REACHED, "cap.reached", 409],
    [PublishProblem.PUBLISH_DUPLICATE, "publish.duplicate", 409],
    [PublishProblem.PUBLISH_NO_CHANGE, "publish.no-change", 409],
    [PublishProblem.REPORT_DUPLICATE, "report.duplicate", 409],
    [PublishProblem.REPORT_UNSUPPORTED_TARGET, "report.unsupported-target", 422],
    [SyncProblem.VERSION_CONFLICT, "version.conflict", 409],
    [SyncProblem.VERSION_MISSING, "version.missing", 409],
    [SyncProblem.DRAFT_CONFLICT, "draft.conflict", 409],
    [SyncProblem.PROGRESS_CONFLICT, "progress.conflict", 409],
  ])("declares %j as code %s with status %i", (code, name, status) => {
    const problem = ProblemCatalogue.STANDARD.problemFor(code);
    expect([problem.codeName(), problem.statusCode()]).toEqual([name, status]);
  });
});
describe("ProblemCatalogue for a code it does not declare", () => {
  it("answers an unprocessable problem for the given code", () => {
    const problem = ProblemCatalogue.STANDARD.problemFor(PublishProblem.FORK_INVALID);
    expect([problem.codeName(), problem.statusCode()]).toEqual(["fork.invalid", 422]);
  });
});
