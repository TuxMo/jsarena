import { Revision, RevisionShape } from "@src/core/publish/revision";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("Revision.first", () => {
  it("is revision 1", () => {
    expect(Revision.first().value()).toBe(1);
  });
});
describe("Revision.next", () => {
  it("numbers the first revision 1 for an item with none", () => {
    expect(Revision.none().next().value()).toBe(1);
  });

  it("adds one to the current revision", () => {
    expect(Revision.of(4).next().value()).toBe(5);
  });
});

describe("Revision.of", () => {
  it.each([0, -1, 1.5, Number.NaN, 1_000_001])("rejects revision %j", (number) => {
    expect(() => Revision.of(number)).toThrow(RangeError);
  });
  it("refuses to number a revision past the largest", () => {
    expect(() => Revision.of(1_000_000).next()).toThrow(RangeError);
  });
});
describe("Revision.equals", () => {
  it("equals a revision of the same number only", () => {
    const fourth = Revision.of(4);
    expect([fourth.equals(Revision.of(4)), fourth.equals(Revision.of(5))]).toEqual([true, false]);
  });
});
describe("RevisionShape", () => {
  it.each([[1], [1_000_000]])("accepts revision %j", (revision) => {
    expect(new RevisionShape().parse(revision).value()).toBe(revision);
  });

  it.each([[0], [1_000_001], [1.5], ["1"]])("rejects %j", (candidate) => {
    expect(new RevisionShape().parse(candidate).isAccepted()).toBe(false);
  });
});
describe("RevisionShape.accepts", () => {
  it("answers whether a candidate is a revision number", () => {
    const shape = new RevisionShape();
    expect([shape.accepts(1), shape.accepts(0)]).toEqual([true, false]);
  });
});

const numbers = fc.integer({ min: 1, max: 999_999 });
describe("Revision properties", () => {
  it("numbers the next revision exactly one past the current one", () => {
    fc.assert(
      fc.property(numbers, (number) => {
        expect(Revision.of(number).next().value()).toBe(number + 1);
      }),
    );
  });
  it("never numbers a revision the same as the one it follows", () => {
    fc.assert(
      fc.property(numbers, (number) => {
        const current = Revision.of(number);
        expect(current.next().equals(current)).toBe(false);
        expect(current.next().value()).toBeGreaterThan(current.value());
      }),
    );
  });
  it("rejects every number outside the revision range", () => {
    const outside = fc.oneof(
      fc.integer({ max: 0 }),
      fc.integer({ min: 1_000_001 }),
      fc.double({ noInteger: true }),
    );
    fc.assert(
      fc.property(outside, (number) => {
        expect(() => Revision.of(number)).toThrow(RangeError);
      }),
    );
  });
});
