import { describe, expect, it } from "vitest";
import { Bound } from "../../../../../scripts/standards/rules/limit/bound.ts";
import { Limit } from "../../../../../scripts/standards/rules/limit/limit.ts";
import { StatementMeasure } from "../../../../../scripts/standards/rules/measures/statement-measure.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new Limit(new StatementMeasure(), new Bound("statement-count", 5))
    .check(new SourceFile("src/a.ts", text).parse())
    .lines();
const body = (lines: string[]) => `function run() {\n${lines.join("\n")}\n}`;

describe("StatementMeasure", () => {
  it("reports a function with six statements", () => {
    const text = body(["a();", "a();", "a();", "a();", "a();", "a();"]);
    expect(found(text)).toEqual([
      "src/a.ts:1 statement-count 6 executable statements; the limit is 5",
    ]);
  });

  it("accepts a function with five statements", () => {
    expect(found(body(["a();", "a();", "a();", "a();", "a();"]))).toEqual([]);
  });

  it("counts statements nested in control structures", () => {
    const text = body(["if (a) {", "a();", "a();", "}", "a();", "a();", "a();"]);
    expect(found(text)).toHaveLength(1);
  });

  it("does not count a for-loop head declaration", () => {
    const text = body(["for (let i = 0; i < 2; i += 1) {", "a();", "a();", "a();", "a();", "}"]);
    expect(found(text)).toEqual([]);
  });

  it("does not count a for-of head declaration", () => {
    const text = body(["for (const x of xs) {", "a();", "a();", "a();", "a();", "}"]);
    expect(found(text)).toEqual([]);
  });
});

describe("StatementMeasure, continued", () => {
  it("counts a statement in a switch case", () => {
    const text = body(["switch (a) {", "case 1:", "a();", "a();", "a();", "a();", "a();", "}"]);
    expect(found(text)).toHaveLength(1);
  });

  it("does not count the statements of a nested function as the outer function's", () => {
    const text = body(["const inner = () => {", "a();", "a();", "a();", "a();", "a();", "};"]);
    expect(found(text)).toEqual([]);
  });

  it("counts an expression body as one statement", () => {
    expect(found("const a = () => b();")).toEqual([]);
  });
});
