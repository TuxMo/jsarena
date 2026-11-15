import { describe, expect, it } from "vitest";
import { Bound } from "../../../../../scripts/standards/rules/limit/bound.ts";
import { Limit } from "../../../../../scripts/standards/rules/limit/limit.ts";
import { ParameterMeasure } from "../../../../../scripts/standards/rules/measures/parameter-measure.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new Limit(new ParameterMeasure(), new Bound("parameter-count", 3))
    .check(new SourceFile("src/a.ts", text).parse())
    .lines();

describe("ParameterMeasure", () => {
  it("reports an arrow function with four parameters", () => {
    expect(found("const run = (a, b, c, d) => a;")).toHaveLength(1);
  });

  it("reports a method with four parameters", () => {
    expect(found("class A {\n  run(a, b, c, d) {}\n}")).toHaveLength(1);
  });

  it("accepts three parameters and counts a destructured parameter as one", () => {
    expect(found("function run({ a, b, c, d }, e, f) {}")).toEqual([]);
  });
});
