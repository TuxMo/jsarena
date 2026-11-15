import { CursorShape, LadderPosition } from "@src/core/ladder/position";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const ENTRY = { rating: 1216, firstPublishedAt: 1_700_000_000_000, itemId: "item-a" };

describe("LadderPosition cursor", () => {
  it("round-trips a ladder position", () => {
    const position = new LadderPosition(ENTRY);
    expect(new CursorShape().parse(position.encode()).value()).toEqual(position.entry);
  });

  it("round-trips a negative rating and an id that contains the separator", () => {
    const position = new LadderPosition({ rating: -4, firstPublishedAt: 0, itemId: "a:b:c" });
    expect(new CursorShape().parse(position.encode()).value()).toEqual(position.entry);
  });

  it("rejects a cursor that is not text", () => {
    expect(new CursorShape().parse(7).isAccepted()).toBe(false);
  });

  it.each([
    "",
    "not-a-cursor",
    "1200:5",
    "x:5:item",
    "1200:y:item",
    "1200:5:",
    "1.5:5:item",
    "1200:-5:item",
    `1200:5:${"i".repeat(65)}`,
  ])("rejects the malformed cursor %j", (text) => {
    expect(new CursorShape().parse(text).isAccepted()).toBe(false);
  });
});

const entries = fc.record({
  rating: fc.integer({ min: -999_999_999_999, max: 9_999_999_999_999 }),
  firstPublishedAt: fc.integer({ min: 0, max: 9_999_999_999_999 }),
  itemId: fc
    .string({ minLength: 1, maxLength: 64 })
    .filter((text) => !/[\n\r\u2028\u2029]/.test(text)),
});
describe("LadderPosition properties", () => {
  it("round-trips every ladder position through its cursor", () => {
    fc.assert(
      fc.property(entries, (entry) => {
        const cursor = new LadderPosition(entry).encode();
        expect(new CursorShape().parse(cursor).value()).toEqual(entry);
      }),
    );
  });
  it("encodes distinct positions to distinct cursors", () => {
    fc.assert(
      fc.property(entries, entries, (first, second) => {
        const same = new LadderPosition(first).encode() === new LadderPosition(second).encode();
        expect(same).toBe(JSON.stringify(first) === JSON.stringify(second));
      }),
    );
  });
  it("rejects any text without a separator", () => {
    fc.assert(
      fc.property(
        fc.string().filter((text) => !text.includes(":")),
        (text) => {
          expect(new CursorShape().parse(text).isAccepted()).toBe(false);
        },
      ),
    );
  });
});
