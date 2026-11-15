import { describe, expect, it } from "vitest";
import { Bound } from "../../../../../scripts/standards/rules/limit/bound.ts";
import { Limit } from "../../../../../scripts/standards/rules/limit/limit.ts";
import { FieldMeasure } from "../../../../../scripts/standards/rules/measures/field-measure.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new Limit(new FieldMeasure(), new Bound("field-count", 2))
    .check(new SourceFile("src/a.ts", text).parse())
    .lines();

describe("FieldMeasure", () => {
  it("reports a class with three instance fields", () => {
    expect(found("class A {\n  a = 1;\n  b = 2;\n  c = 3;\n}")).toEqual([
      "src/a.ts:1 field-count 3 instance fields; the limit is 2",
    ]);
  });

  it("does not count static fields or methods", () => {
    expect(found("class A {\n  static a = 1;\n  static b = 2;\n  c = 3;\n  d() {}\n}")).toEqual([]);
  });

  it("counts constructor parameter properties as fields", () => {
    const text =
      "class A {\n  constructor(readonly a: number, private b: number, public c: number) {}\n}";
    expect(found(text)).toHaveLength(1);
  });

  it("counts accessor fields", () => {
    expect(
      found("class A {\n  accessor a = 1;\n  accessor b = 2;\n  accessor c = 3;\n}"),
    ).toHaveLength(1);
  });
});
