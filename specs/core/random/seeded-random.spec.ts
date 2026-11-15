import { SeededRandom } from "@src/core/random/seeded-random";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function sequence(seed: number, length: number): number[] {
  const random = new SeededRandom(seed);
  return Array.from({ length }, () => random.nextUint32());
}

describe("SeededRandom", () => {
  it("repeats the same sequence for the same seed", () => {
    expect(sequence(42, 5)).toEqual(sequence(42, 5));
  });

  it("produces a different sequence for a different seed", () => {
    expect(sequence(42, 5)).not.toEqual(sequence(43, 5));
  });

  it("keeps integers inside the requested bound", () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer({ min: 1, max: 1000 }), (seed, bound) => {
        const value = new SeededRandom(seed).nextInt(bound);
        return value >= 0 && value < bound;
      }),
    );
  });

  it("picks an item from the list", () => {
    expect(["ghost", "imp"]).toContain(new SeededRandom(7).pick(["ghost", "imp"]));
  });

  it("shuffles into a permutation of the original items", () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(fc.integer(), { maxLength: 20 }), (seed, items) => {
        const shuffled = new SeededRandom(seed).shuffle(items);
        expect([...shuffled].sort()).toEqual([...items].sort());
      }),
    );
  });

  it("leaves the input list untouched when shuffling", () => {
    const items = ["a", "b", "c", "d"];
    new SeededRandom(3).shuffle(items);
    expect(items).toEqual(["a", "b", "c", "d"]);
  });
  it("refuses to pick from nothing", () => {
    expect(() => new SeededRandom(1).pick([])).toThrow(RangeError);
  });
});

describe("SeededRandom stream independence", () => {
  it("leaves a stream of the same seed unchanged by any draws from another stream", () => {
    fc.assert(
      fc.property(
        fc.integer(),
        fc.integer(),
        fc.integer({ min: 0, max: 200 }),
        (seed, cosmeticSeed, draws) => {
          const untouched = sequence(seed, 5);
          const cosmetic = new SeededRandom(cosmeticSeed);
          Array.from({ length: draws }, () => cosmetic.nextUint32());
          expect(sequence(seed, 5)).toEqual(untouched);
        },
      ),
    );
  });
  it("repeats its stream for every seed, whatever its length", () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer({ min: 0, max: 50 }), (seed, length) => {
        expect(sequence(seed, length)).toEqual(sequence(seed, length));
      }),
    );
  });
});
