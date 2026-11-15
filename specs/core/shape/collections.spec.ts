import { ByteSize } from "@src/core/limits/byte-size";
import { ArrayShape, LiteralShape, NullableShape, OneOfShape } from "@src/core/shape/collections";
import { ExactShape } from "@src/core/shape/exact";
import { NumberBounds, NumberShape } from "@src/core/shape/numbers";
import { StringShape } from "@src/core/shape/text";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const text = (maxBytes: number) => new StringShape(ByteSize.bytes(maxBytes));
describe("ArrayShape", () => {
  const shape = new ArrayShape(text(3), 2);
  it("accepts items that each satisfy the item shape", () => {
    expect(shape.parse(["a", "bc"]).value()).toEqual(["a", "bc"]);
  });
  it("accepts an empty array", () => {
    expect(shape.parse([]).value()).toEqual([]);
  });
  it("rejects more items than the maximum with the payload code", () => {
    expect(shape.parse(["a", "b", "c"]).code().name).toBe("payload.too-large");
  });
  it("returns the code of the first failing item", () => {
    expect(shape.parse(["a", "abcd"]).code().name).toBe("payload.too-large");
  });
  it("rejects an item of the wrong type", () => {
    expect(shape.parse(["a", 2]).code().name).toBe("shape.invalid");
  });
  it.each([["a"], [null], [{ length: 0 }], [undefined]])("rejects the non-array %j", (value) => {
    expect(shape.parse(value).code().name).toBe("shape.invalid");
  });
});
describe("OneOfShape", () => {
  const shape = new OneOfShape(
    new ExactShape({ name: text(4) }),
    new ExactShape({ name: text(4), score: new NumberShape(NumberBounds.between(0, 9)) }),
  );
  it("accepts a value that matches the first shape", () => {
    expect(shape.parse({ name: "bot" }).value()).toEqual({ name: "bot" });
  });
  it("accepts a value that matches a later shape", () => {
    expect(shape.parse({ name: "bot", score: 2 }).value()).toEqual({ name: "bot", score: 2 });
  });
  it("rejects a value that matches none of the shapes", () => {
    expect(shape.parse({ name: "bot", score: 20 }).code().name).toBe("shape.invalid");
  });
  it("rejects everything when given no shapes", () => {
    expect(new OneOfShape().parse({}).code().name).toBe("shape.invalid");
  });
});
describe("NullableShape", () => {
  const shape = new NullableShape(text(4));
  it("accepts null", () => {
    expect(shape.parse(null).value()).toBeNull();
  });
  it("accepts a value the inner shape accepts", () => {
    expect(shape.parse("bot").value()).toBe("bot");
  });
  it("rejects undefined", () => {
    expect(shape.parse(undefined).code().name).toBe("shape.invalid");
  });
  it("reports the inner shape failure", () => {
    expect(shape.parse("robot").code().name).toBe("payload.too-large");
  });
});
describe("LiteralShape", () => {
  const shape = new LiteralShape("public", "private");
  it.each([["public"], ["private"]])("accepts the listed value %s", (value) => {
    expect(shape.parse(value).value()).toBe(value);
  });
  it.each([["Public"], ["unlisted"], [1], [null], [undefined]])("rejects %j", (value) => {
    expect(shape.parse(value).code().name).toBe("shape.invalid");
  });
  it("accepts a listed number", () => {
    expect(new LiteralShape(1, 2).parse(2).value()).toBe(2);
  });
});

describe("ArrayShape properties", () => {
  const maximum = 5;
  const shape = new ArrayShape(text(3), maximum);

  it("accepts an array if and only if it holds at most the maximum number of items", () => {
    fc.assert(
      fc.property(fc.array(fc.constant("a"), { maxLength: 12 }), (items) => {
        expect(shape.parse(items).isAccepted()).toBe(items.length <= maximum);
      }),
    );
  });

  it("rejects a too-long array as too large and an array with any wrong item as invalid", () => {
    fc.assert(
      fc.property(fc.array(fc.constant("a"), { minLength: 6, maxLength: 12 }), (items) => {
        expect(shape.parse(items).code().name).toBe("payload.too-large");
        expect(shape.parse([...items.slice(0, 2), 7]).code().name).toBe("shape.invalid");
      }),
    );
  });
});
