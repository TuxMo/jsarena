import { describe, expect, it } from "vitest";
import { FunctionReturns } from "../../../../../scripts/standards/syntax/function/function-returns.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const countsOf = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .functions()
    .map((node) => new FunctionReturns(node).values().length);
describe("FunctionReturns", () => {
  it("lists the argument of each return statement", () => {
    expect(countsOf("function f(a) {\n  if (a) {\n    return 1;\n  }\n  return 2;\n}")).toEqual([
      2,
    ]);
  });
  it("lists the body of an arrow function with an expression body", () => {
    expect(countsOf("const f = () => 1;")).toEqual([1]);
  });
  it("leaves out a bare return and the returns of a nested function", () => {
    const text = "function f() {\n  const g = () => {\n    return 1;\n  };\n  return;\n}";
    expect(countsOf(text)).toEqual([0, 1]);
  });
});
