import { describe, expect, it } from "vitest";
import { FunctionMap } from "../../../../../scripts/standards/rules/smell/function-map.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new FunctionMap().check(new SourceFile("src/a.ts", text).parse()).lines();

describe("FunctionMap reports", () => {
  it("a module object literal of arrow functions", () => {
    expect(found("const handlers = { a: () => 1 };")).toHaveLength(1);
  });

  it("a static object literal of methods", () => {
    expect(found("class A {\n  static H = {\n    a() {},\n  };\n}")).toHaveLength(1);
  });

  it("a default-exported object literal of functions", () => {
    expect(found("export default { a: function () {} };")).toHaveLength(1);
  });
});

describe("FunctionMap reports evasions", () => {
  it("an instance field object literal of functions", () => {
    expect(found("class A {\n  h = { a: () => 1 };\n}")).toHaveLength(1);
  });
  it("a parenthesized or asserted object literal of functions", () => {
    expect(found("const h = ({ a: () => 1 }) as const;")).toHaveLength(1);
  });
});
describe("FunctionMap accepts", () => {
  it("an object literal of plain values", () => {
    expect(found("const values = { a: 1 };")).toEqual([]);
  });
});
