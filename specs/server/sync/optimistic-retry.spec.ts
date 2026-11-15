import { SyncProblem } from "@src/core/problems/code";
import { LostRace } from "@src/server/db/lost-race";
import { OptimisticRetry } from "@src/server/sync/optimistic-retry";
import { describe, expect, it } from "vitest";

describe("OptimisticRetry", () => {
  it("returns the first outcome that is not a lost race", async () => {
    let calls = 0;
    const attempt = async () => {
      calls += 1;
      if (calls === 1) {
        throw new LostRace();
      }
      return "settled";
    };
    expect(await new OptimisticRetry(SyncProblem.DRAFT_CONFLICT).run(attempt)).toBe("settled");
  });

  it("stops after the attempt limit and throws the supplied failure", async () => {
    let calls = 0;
    const attempt = async () => {
      calls += 1;
      throw new LostRace();
    };
    const retry = new OptimisticRetry(SyncProblem.DRAFT_CONFLICT);
    await expect(retry.run(attempt)).rejects.toThrow("draft.conflict");
    expect(calls).toBe(3);
  });
});
