import {
  AccessProblem,
  ChallengeProblem,
  IdentityProblem,
  PublishProblem,
  ReplayProblem,
  ShapeProblem,
  SyncProblem,
} from "@src/core/problems/code";
import { describe, expect, it } from "vitest";

describe("ProblemCode", () => {
  it.each([
    [ShapeProblem.INVALID, ShapeProblem.TOO_LARGE, "shape.invalid"],
    [IdentityProblem.HANDLE_FORMAT, IdentityProblem.NAME_EMPTY, "handle.format"],
    [ReplayProblem.SEED_USED, ReplayProblem.EXPIRED, "seed.used"],
    [AccessProblem.AUTH_REQUIRED, AccessProblem.INTERNAL, "auth.required"],
    [PublishProblem.CAP_REACHED, PublishProblem.FORK_INVALID, "cap.reached"],
    [SyncProblem.DRAFT_CONFLICT, SyncProblem.VERSION_CONFLICT, "draft.conflict"],
    [ChallengeProblem.PAIR_LIMIT, ChallengeProblem.NOT_PUBLIC, "pair.limit"],
  ])("names %# by its wire code and equals only the same code", (code, other, name) => {
    expect([code.name, code.equals(code), code.equals(other)]).toEqual([name, true, false]);
  });
  it("keeps every wire code unique across families", () => {
    const names = [
      ...Object.values(ShapeProblem),
      ...Object.values(IdentityProblem),
      ...Object.values(ReplayProblem),
      ...Object.values(AccessProblem),
      ...Object.values(PublishProblem),
      ...Object.values(SyncProblem),
      ...Object.values(ChallengeProblem),
    ].map((code) => code.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
