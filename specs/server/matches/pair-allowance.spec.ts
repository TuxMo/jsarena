import { PairKey, type RankedMatchTime } from "@src/core/rating/pair-limit";
import { PairAllowance } from "@src/server/matches/pair-allowance";
import { PairLimited } from "@src/server/matches/pair-limited";
import type { PairHistory } from "@src/server/matches/store/pair-history";
import { describe, expect, it } from "vitest";

const NOW = 10_000_000;
const KEY = PairKey.between("mine", "theirs");
const allowance = (recent: readonly RankedMatchTime[]) =>
  new PairAllowance({ recent: async () => recent } as unknown as PairHistory);
const matchesAt = (count: number): RankedMatchTime[] =>
  Array.from({ length: count }, () => ({ pairKey: KEY, submittedAt: NOW - 1 }));
describe("PairAllowance", () => {
  it("admits a pair with no recent matches", async () => {
    await expect(allowance([]).assertWithin(KEY, NOW)).resolves.toBeUndefined();
  });
  it("refuses a pair over its limit with a pair limit failure carrying the wait", async () => {
    const refusal = allowance(matchesAt(20)).assertWithin(KEY, NOW);
    await expect(refusal).rejects.toBeInstanceOf(PairLimited);
    await expect(refusal).rejects.toMatchObject({ retryAfterSeconds: expect.any(Number) });
  });
  it("lets a failure that is not a rate limit pass through unchanged", async () => {
    const malformed = [null] as unknown as RankedMatchTime[];
    await expect(allowance(malformed).assertWithin(KEY, NOW)).rejects.toBeInstanceOf(TypeError);
  });
});
