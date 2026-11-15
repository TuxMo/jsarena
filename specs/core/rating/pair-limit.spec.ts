import { PairKey, PairLimit } from "@src/core/rating/pair-limit";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const NOW = 1_000_000_000;
const HOUR = 3_600_000;
const KEY = PairKey.between("item-a", "item-b");
function matchesAt(...agesInHours: number[]) {
  return agesInHours.map((age) => ({ pairKey: KEY, submittedAt: NOW - age * HOUR }));
}
describe("PairKey", () => {
  it("is the same in either direction", () => {
    const reversed = PairKey.between("item-b", "item-a");
    expect(reversed.value()).toBe(PairKey.between("item-a", "item-b").value());
  });
  it("differs for different pairs", () => {
    expect(PairKey.between("item-a", "item-c").value()).not.toBe(KEY.value());
  });
});
describe("PairLimit.admit", () => {
  const limit = new PairLimit(KEY);
  it("allows a pair with four matches in 24 hours", () => {
    expect(() => limit.admit(matchesAt(1, 2, 3, 4), NOW)).not.toThrow();
  });
  it("denies a pair with five matches and waits for the oldest", () => {
    expect(() => limit.admit(matchesAt(1, 2, 3, 4, 20), NOW)).toThrow(
      expect.objectContaining({ retryAfterSeconds: 4 * 3600 }),
    );
  });
  it("ignores matches older than 24 hours", () => {
    expect(() => limit.admit(matchesAt(1, 2, 3, 4, 25), NOW)).not.toThrow();
  });
  it("ignores matches of other pairs", () => {
    const others = [1, 2, 3, 4, 5].map(() => ({
      pairKey: PairKey.between("item-a", "item-c"),
      submittedAt: NOW - HOUR,
    }));
    expect(() => limit.admit(others, NOW)).not.toThrow();
  });
});
describe("PairLimit.admit properties", () => {
  const DAY = 24 * HOUR;
  type Played = { first: string; second: string; age: number };
  const items = fc.constantFrom("item-a", "item-b", "item-c");
  const match = fc.record({
    first: items,
    second: items,
    age: fc.integer({ min: 0, max: 2 * DAY }),
  });
  const matches = fc.array(match, { maxLength: 30 });
  const recorded = (list: readonly Played[]) =>
    list.map(({ first, second, age }) => ({
      pairKey: PairKey.between(first, second),
      submittedAt: NOW - age,
    }));
  const outcome = (limit: PairLimit, list: ReturnType<typeof recorded>) => {
    try {
      limit.admit(list, NOW);
      return 0;
    } catch (error) {
      return (error as { retryAfterSeconds: number }).retryAfterSeconds;
    }
  };

  it("accepts a challenge if and only if fewer than 5 matches of the pair fall in the last 24 hours", () => {
    fc.assert(
      fc.property(matches, items, items, (list, one, other) => {
        const inWindow = list.filter(
          ({ first, second, age }) =>
            age < DAY && [first, second].sort().join() === [one, other].sort().join(),
        );
        const denied = outcome(new PairLimit(PairKey.between(one, other)), recorded(list)) > 0;
        expect(denied).toBe(inWindow.length >= 5);
      }),
    );
  });

  it("ignores matches between other pairs and the direction of the challenge", () => {
    fc.assert(
      fc.property(matches, (list) => {
        const own = list.map((entry) => ({ ...entry, first: "item-a", second: "item-b" }));
        const noise = [
          ...recorded(list.map((entry) => ({ ...entry, first: "item-a", second: "item-c" }))),
          ...recorded(own),
        ];
        const forward = outcome(new PairLimit(PairKey.between("item-a", "item-b")), noise);
        const backward = outcome(new PairLimit(PairKey.between("item-b", "item-a")), recorded(own));
        expect(forward).toBe(backward);
      }),
    );
  });

  it("answers a denial with a retry between one second and the 24 hour window and records nothing", () => {
    const recent = fc.array(fc.integer({ min: 0, max: DAY - 1 }), { minLength: 5, maxLength: 12 });
    fc.assert(
      fc.property(recent, (ages) => {
        const own = recorded(ages.map((age) => ({ first: "item-b", second: "item-a", age })));
        const before = JSON.stringify(own);
        const seconds = outcome(new PairLimit(KEY), own);
        expect([seconds >= 1, seconds <= DAY / 1000]).toEqual([true, true]);
        expect(JSON.stringify(own)).toBe(before);
      }),
    );
  });
});
