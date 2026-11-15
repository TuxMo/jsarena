import { ExecutionLimits } from "@src/core/sandbox/limits";
import { StrategySource } from "@src/core/sandbox/quickjs/strategy-source";
import { describe, expect, it } from "vitest";

const LIMITS = new ExecutionLimits({ ...ExecutionLimits.DEFAULT.values(), sourceBytes: 4 });
describe("StrategySource", () => {
  it("fits a source at the byte limit", () => {
    expect(new StrategySource("abcd").fitsWithin(LIMITS)).toBe(true);
  });
  it("measures the limit in UTF-8 bytes", () => {
    expect(new StrategySource("ab€").fitsWithin(LIMITS)).toBe(false);
  });
  it.each([
    [1, true],
    [3, true],
    [4, false],
    [undefined, false],
  ])("treats line %j of a three-line source as inside it: %s", (line, inside) => {
    expect(new StrategySource("a\nb\nc").contains(line)).toBe(inside);
  });
});
