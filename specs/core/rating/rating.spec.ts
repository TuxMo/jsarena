import { Outcome } from "@src/core/rating/outcome";
import { Rating, RatingShape } from "@src/core/rating/rating";
import { RatingChangeShape } from "@src/core/rating/rating-change";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function deltas(challengerPoints: number, opponentPoints: number, outcome: Outcome) {
  const exchange = Rating.of(challengerPoints).settle(Rating.of(opponentPoints), outcome);
  return {
    challengerDelta: exchange.forChallenger().amount(),
    opponentDelta: exchange.forOpponent().amount(),
  };
}
describe("Rating.settle", () => {
  it("gives the winner 16 points between equal ratings", () => {
    expect(deltas(1200, 1200, Outcome.WIN)).toEqual({ challengerDelta: 16, opponentDelta: -16 });
  });
  it("takes 16 points from the loser between equal ratings", () => {
    expect(deltas(1200, 1200, Outcome.LOSS)).toEqual({ challengerDelta: -16, opponentDelta: 16 });
  });
  it("changes nothing for a draw between equal ratings", () => {
    expect(deltas(1200, 1200, Outcome.DRAW)).toEqual({ challengerDelta: 0, opponentDelta: 0 });
  });
  it("rewards an upset win over a higher rating", () => {
    expect(deltas(1200, 1600, Outcome.WIN)).toEqual({ challengerDelta: 29, opponentDelta: -29 });
  });
  it("costs little to lose to a higher rating", () => {
    expect(deltas(1200, 1600, Outcome.LOSS)).toEqual({ challengerDelta: -3, opponentDelta: 3 });
  });
  it("pays the lower rating for a draw against a higher rating", () => {
    expect(deltas(1200, 1600, Outcome.DRAW)).toEqual({ challengerDelta: 13, opponentDelta: -13 });
  });
  it("never reports a negative zero", () => {
    expect(Object.is(deltas(1200, 1200, Outcome.DRAW).opponentDelta, 0)).toBe(true);
  });
});
describe("Rating.START", () => {
  it("is 1200 points", () => {
    expect(Rating.START.value()).toBe(1200);
  });
});
describe("Rating.of", () => {
  it.each([Number.NaN, Number.POSITIVE_INFINITY, 1_000_001, -1_000_001])(
    "rejects %j points",
    (points) => {
      expect(() => Rating.of(points)).toThrow(RangeError);
    },
  );
});
describe("RatingShape", () => {
  it("accepts ratings within one million points of zero", () => {
    const answers = [-1_000_000, 1_000_000, 1_000_001].map((points) =>
      new RatingShape().parse(points).isAccepted(),
    );
    expect(answers).toEqual([true, true, false]);
  });
});
describe("RatingChangeShape", () => {
  it("accepts whole changes up to the K-factor of 32", () => {
    const answers = [-32, 32, 33, 1.5].map((points) =>
      new RatingChangeShape().parse(points).isAccepted(),
    );
    expect(answers).toEqual([true, true, false, false]);
  });
});
describe("RatingShape.accepts", () => {
  it("answers whether a candidate is a rating", () => {
    const shape = new RatingShape();
    expect([shape.accepts(1200), shape.accepts(Number.NaN)]).toEqual([true, false]);
  });
});
describe("Rating.settle properties", () => {
  const points = fc.integer({ min: -5000, max: 5000 });
  const outcomes = fc.constantFrom(Outcome.WIN, Outcome.DRAW, Outcome.LOSS);

  it("is zero-sum and keeps the challenger change within 32 points", () => {
    fc.assert(
      fc.property(points, points, outcomes, (challenger, opponent, outcome) => {
        const { challengerDelta, opponentDelta } = deltas(challenger, opponent, outcome);
        expect(challengerDelta + opponentDelta).toBe(0);
        expect(Math.abs(challengerDelta)).toBeLessThanOrEqual(32);
      }),
    );
  });

  it("never pays a better outcome less than a worse one", () => {
    fc.assert(
      fc.property(points, points, (challenger, opponent) => {
        const win = deltas(challenger, opponent, Outcome.WIN).challengerDelta;
        const draw = deltas(challenger, opponent, Outcome.DRAW).challengerDelta;
        const loss = deltas(challenger, opponent, Outcome.LOSS).challengerDelta;
        expect([win >= draw, draw >= loss]).toEqual([true, true]);
      }),
    );
  });

  it("pays a win less as the challenger starts higher against the same opponent", () => {
    fc.assert(
      fc.property(points, fc.nat(2000), points, (lower, gap, opponent) => {
        const modest = deltas(lower, opponent, Outcome.WIN).challengerDelta;
        const strong = deltas(lower + gap, opponent, Outcome.WIN).challengerDelta;
        expect(modest).toBeGreaterThanOrEqual(strong);
      }),
    );
  });

  it("never reports a negative zero for either side", () => {
    fc.assert(
      fc.property(points, points, outcomes, (challenger, opponent, outcome) => {
        const { challengerDelta, opponentDelta } = deltas(challenger, opponent, outcome);
        expect([Object.is(challengerDelta, -0), Object.is(opponentDelta, -0)]).toEqual([
          false,
          false,
        ]);
      }),
    );
  });
});
