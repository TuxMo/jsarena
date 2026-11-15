import { ByteSize } from "@src/core/limits/byte-size";
import { AnythingShape, JsonObjectShape, RecordShape } from "@src/core/shape/records";
import { describe, expect, it } from "vitest";

describe("AnythingShape", () => {
  it("accepts any value so a later check can judge it", () => {
    const shape = new AnythingShape();
    expect([shape.parse(null).isAccepted(), shape.parse({ a: 1 }).isAccepted()]).toEqual([
      true,
      true,
    ]);
  });
});
describe("RecordShape", () => {
  it("accepts an object and rejects arrays and null", () => {
    const shape = new RecordShape();
    const answers = [{}, [], null].map((value) => shape.parse(value).isAccepted());
    expect(answers).toEqual([true, false, false]);
  });
});
describe("JsonObjectShape", () => {
  const shape = new JsonObjectShape(ByteSize.bytes(10));
  it("accepts an object whose JSON fits", () => {
    expect(shape.parse({ a: 1 }).value()).toEqual({ a: 1 });
  });
  it("rejects an object whose JSON is too large", () => {
    expect(shape.parse({ a: "long text" }).code().name).toBe("payload.too-large");
  });
  it("rejects a non-object", () => {
    expect(shape.parse("text").code().name).toBe("shape.invalid");
  });
});
