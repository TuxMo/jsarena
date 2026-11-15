import { describe, expect, it } from "vitest";
import { Bound } from "../../../../../scripts/standards/rules/limit/bound.ts";
import { Limit } from "../../../../../scripts/standards/rules/limit/limit.ts";
import { ClassLengthMeasure } from "../../../../../scripts/standards/rules/measures/class-length-measure.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new Limit(new ClassLengthMeasure(), new Bound("class-length", 50))
    .check(new SourceFile("src/a.ts", text).parse())
    .lines();
const classOfLines = (count: number) =>
  `class A {\n${Array.from({ length: count - 2 }, () => "  a = 1;").join("\n")}\n}`;

describe("ClassLengthMeasure", () => {
  it("reports a class of 51 lines", () => {
    expect(found(classOfLines(51))).toEqual(["src/a.ts:1 class-length 51 lines; the limit is 50"]);
  });

  it("accepts a class of 50 lines", () => {
    expect(found(classOfLines(50))).toEqual([]);
  });

  it("reports a class expression", () => {
    expect(found(`const A = ${classOfLines(51)};`)).toHaveLength(1);
  });
});
