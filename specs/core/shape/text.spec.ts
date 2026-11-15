import { ByteSize } from "@src/core/limits/byte-size";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import {
  IdentifierShape,
  LanguageShape,
  PatternShape,
  ReferenceShape,
  StrategySourceShape,
  StringShape,
} from "@src/core/shape/text";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("StringShape", () => {
  const shape = new StringShape(ByteSize.bytes(4));
  it("accepts a string within the byte limit", () => {
    expect(shape.parse("abcd").value()).toBe("abcd");
  });
  it("counts UTF-8 bytes rather than characters", () => {
    expect(shape.parse("é€").code().name).toBe("payload.too-large");
  });
  it("accepts multi-byte text that fits exactly", () => {
    expect(shape.parse("éé").value()).toBe("éé");
  });
  it.each([[1], [null], [undefined], [["a"]], [{}]])("rejects the non-string %j", (value) => {
    expect(shape.parse(value).code().name).toBe("shape.invalid");
  });
});
describe("PatternShape", () => {
  it("accepts matching strings and rejects the rest", () => {
    const shape = new PatternShape(/^[0-9]+$/);
    expect([
      shape.parse("12").isAccepted(),
      shape.parse("a").isAccepted(),
      shape.parse(1).isAccepted(),
    ]).toEqual([true, false, false]);
  });
});
describe("IdentifierShape", () => {
  const shape = new IdentifierShape();
  it.each(["a", "abc.DEF_123-x", "x".repeat(64)])("accepts %j", (value) => {
    expect(shape.parse(value).value()).toBe(value);
  });
  it.each(["", "x".repeat(65), "colon:no", null])("rejects %j", (value) => {
    expect(shape.parse(value).isAccepted()).toBe(false);
  });
  it("reveals its pattern source and maximum length", () => {
    expect([shape.source(), shape.maximumLength()]).toEqual(["[A-Za-z0-9._-]{1,64}", 64]);
  });
});
describe("StrategySourceShape", () => {
  const shape = new StrategySourceShape();
  it("accepts source of exactly 32,768 bytes", () => {
    const source = "a".repeat(32_768);
    expect(shape.parse(source).value()).toBe(source);
  });
  it("rejects source of 32,769 bytes with the payload code", () => {
    expect(shape.parse("a".repeat(32_769)).code().name).toBe("payload.too-large");
  });
  it("measures UTF-8 bytes against the sandbox source limit", () => {
    const source = "€".repeat(Math.floor(ExecutionLimits.DEFAULT.values().sourceBytes / 3) + 1);
    expect(shape.parse(source).code().name).toBe("payload.too-large");
  });
  it("rejects a non-string", () => {
    expect(shape.parse(12).code().name).toBe("shape.invalid");
  });
});
describe("LanguageShape", () => {
  const shape = new LanguageShape();
  it.each(["javascript", "python", "c-sharp", "go2"])("accepts %s", (language) => {
    expect(shape.parse(language).isAccepted()).toBe(true);
  });
  it.each([
    ["uppercase", "Python"],
    ["a leading digit", "2go"],
    ["spaces", "java script"],
    ["too long", "a".repeat(33)],
    ["not text", 7],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(shape.parse(value).isAccepted()).toBe(false);
  });
});
describe("ReferenceShape", () => {
  const shape = new ReferenceShape();
  it("accepts any text of up to 64 bytes, so a later lookup can say it does not exist", () => {
    expect(shape.parse("draft:learn:1").value()).toBe("draft:learn:1");
  });
  it("rejects text over 64 bytes with the payload code", () => {
    expect(shape.parse("x".repeat(65)).code().name).toBe("payload.too-large");
  });
  it("rejects a non-string", () => {
    expect(shape.parse(1).code().name).toBe("shape.invalid");
  });
});

describe("StrategySourceShape properties", () => {
  const shape = new StrategySourceShape();
  const twoByteCharacters = fc.integer({ min: 16_380, max: 16_388 });

  it("accepts a source if and only if its UTF-8 length is at most 32,768 bytes", () => {
    fc.assert(
      fc.property(twoByteCharacters, (count) => {
        const bytes = count * 2;
        expect(shape.parse("é".repeat(count)).isAccepted()).toBe(bytes <= 32_768);
      }),
    );
  });

  it("accepts any short source unchanged and rejects any oversize one as too large", () => {
    const short = fc.string({ maxLength: 200 });
    const oversize = fc.integer({ min: 32_769, max: 40_000 });
    fc.assert(
      fc.property(short, (source) => {
        expect(shape.parse(source).value()).toBe(source);
      }),
    );
    fc.assert(
      fc.property(oversize, (length) => {
        expect(shape.parse("a".repeat(length)).code().name).toBe("payload.too-large");
      }),
    );
  });
});
