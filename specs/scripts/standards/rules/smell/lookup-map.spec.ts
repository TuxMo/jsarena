import { describe, expect, it } from "vitest";
import { LookupMap } from "../../../../../scripts/standards/rules/smell/lookup-map.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new LookupMap().check(new SourceFile("src/a.ts", text).parse()).lines();

describe("LookupMap reports", () => {
  it("an object literal indexed by a variable", () => {
    expect(found("const x = { a: 1, b: 2 }[code];")).toHaveLength(1);
  });

  it("a static table indexed through its class", () => {
    expect(
      found("class A {\n  static T = { a: 1 };\n  run(k) {\n    return A.T[k];\n  }\n}"),
    ).toHaveLength(1);
  });

  it("a static table indexed through this", () => {
    expect(
      found("class A {\n  static T = { a: 1 };\n  run(k) {\n    return this.T[k];\n  }\n}"),
    ).toHaveLength(1);
  });
});

describe("LookupMap reports evasions", () => {
  it("a parenthesized or asserted object literal", () => {
    expect(found("const x = ({ a: 1, b: 2 })[code];")).toHaveLength(1);
    expect(found("const y = ({ a: 1 } as const)[code];")).toHaveLength(1);
  });
  it("a local alias of an object literal", () => {
    expect(found("function f(k) {\n  const t = { a: 1 };\n  return t[k];\n}")).toHaveLength(1);
  });
  it("a local alias of a static table", () => {
    const text =
      "class A {\n  static T = { a: 1 };\n  run(k) {\n    const t = A.T;\n    return t[k];\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("a static map table and a read of a map literal by key", () => {
    const text = 'class A {\n  private static readonly T = new Map([["a", 1]]);\n}';
    expect(found(text)).toHaveLength(1);
    expect(found('function f(k) {\n  return new Map([["a", 1]]).get(k);\n}')).toHaveLength(1);
  });
  it("a read of a local map table by key", () => {
    const text = 'function f(k) {\n  const t = new Map([["a", 1]]);\n  return t.get(k);\n}';
    expect(found(text)).toHaveLength(1);
  });
});
describe("LookupMap accepts", () => {
  it("a property read by name, an index into an array, and an unrelated object", () => {
    const text =
      "class A {\n  static T = { a: 1 };\n  run(k) {\n    return [A.T.a, [1][k], other[k]];\n  }\n}";
    expect(found(text)).toEqual([]);
  });
  it("an empty object, a map built from data, and a table written by key", () => {
    const text =
      "function f(k, rows) {\n  const seen = {};\n  seen[k] = 1;\n  const m = new Map(rows);\n  return m.get(k);\n}";
    expect(found(text)).toEqual([]);
  });
});
