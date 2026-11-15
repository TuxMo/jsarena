import { ByteSize } from "@src/core/limits/byte-size";
import { ExactShape } from "@src/core/shape/exact";
import { NumberBounds, NumberShape } from "@src/core/shape/numbers";
import { StringShape } from "@src/core/shape/text";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("ExactShape", () => {
  const shape = new ExactShape({
    name: new StringShape(ByteSize.bytes(4)),
    score: new NumberShape(NumberBounds.between(0, 9)),
  });
  it("accepts an object with exactly the declared keys", () => {
    expect(shape.parse({ name: "bot", score: 3 }).value()).toEqual({ name: "bot", score: 3 });
  });
  it("drops nothing and adds nothing to the accepted value", () => {
    expect(shape.parse({ score: 3, name: "bot" }).value()).toEqual({ name: "bot", score: 3 });
  });
  it("rejects an unknown key", () => {
    expect(shape.parse({ name: "bot", score: 3, extra: 1 }).code().name).toBe("shape.invalid");
  });
  it("rejects a missing key", () => {
    expect(shape.parse({ name: "bot" }).code().name).toBe("shape.invalid");
  });
  it("rejects a key that replaces a missing one with an unknown one", () => {
    expect(shape.parse({ name: "bot", other: 3 }).code().name).toBe("shape.invalid");
  });
  it("rejects a value of the wrong type", () => {
    expect(shape.parse({ name: "bot", score: "3" }).code().name).toBe("shape.invalid");
  });
  it("reports an oversize value with the payload code", () => {
    expect(shape.parse({ name: "robot", score: 3 }).code().name).toBe("payload.too-large");
  });
  it("rejects an own __proto__ key as unknown", () => {
    const parsed = JSON.parse('{"name":"bot","score":3,"__proto__":{}}');
    expect(shape.parse(parsed).code().name).toBe("shape.invalid");
  });
  it("ignores inherited properties when checking keys", () => {
    const inherited = Object.create({ name: "bot", score: 3 });
    expect(shape.parse(inherited).code().name).toBe("shape.invalid");
  });
  it.each([[null], [undefined], ["text"], [4], [[]], [[{ name: "bot", score: 3 }]]])(
    "rejects the non-object %j",
    (value) => {
      expect(shape.parse(value).code().name).toBe("shape.invalid");
    },
  );
  it("validates nested exact shapes", () => {
    const nested = new ExactShape({ inner: shape });
    const candidate = { inner: { name: "bot", score: 1, extra: true } };
    expect(nested.parse(candidate).code().name).toBe("shape.invalid");
  });
});

describe("ExactShape properties", () => {
  const shape = new ExactShape({
    name: new StringShape(ByteSize.bytes(8)),
    score: new NumberShape(NumberBounds.between(0, 9)),
  });
  const valid = fc.record({
    name: fc.string({ unit: "binary-ascii", maxLength: 8 }),
    score: fc.integer({ min: 0, max: 9 }),
  });
  const notText = fc.oneof(fc.integer(), fc.boolean(), fc.constant(null), fc.array(fc.integer()));

  it("accepts every value with exactly the declared keys, types, and sizes", () => {
    fc.assert(
      fc.property(valid, (value) => {
        expect(shape.parse(value).value()).toEqual(value);
      }),
    );
  });

  it("rejects every value carrying a key the shape does not declare", () => {
    const extra = fc.string({ minLength: 1 }).filter((key) => key !== "name" && key !== "score");
    fc.assert(
      fc.property(valid, extra, fc.anything(), (value, key, other) => {
        const parsed = shape.parse(
          Object.defineProperty({ ...value }, key, { value: other, enumerable: true }),
        );
        expect(parsed.code().name).toBe("shape.invalid");
      }),
    );
  });

  it("rejects every value missing a declared key or holding the wrong type", () => {
    fc.assert(
      fc.property(valid, notText, (value, wrong) => {
        expect(shape.parse({ score: value.score }).code().name).toBe("shape.invalid");
        expect(shape.parse({ ...value, name: wrong }).code().name).toBe("shape.invalid");
      }),
    );
  });

  it("rejects every oversize string with the payload code and never accepts it", () => {
    const oversize = fc.string({ unit: "binary-ascii", minLength: 9, maxLength: 64 });
    fc.assert(
      fc.property(oversize, (name) => {
        const parsed = shape.parse({ name, score: 1 });
        expect([parsed.isAccepted(), parsed.code().name]).toEqual([false, "payload.too-large"]);
      }),
    );
  });
});
