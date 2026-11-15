import { describe, expect, it } from "vitest";
import { TableLiteral } from "../../../../../scripts/standards/rules/smell/table-literal.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const verdicts = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .moduleMembers()
    .flatMap((member) => member.constants())
    .map((declared) => {
      const literal = new TableLiteral(declared.node);
      return [literal.isObject(), literal.isMap(), literal.matches()];
    });
describe("TableLiteral", () => {
  it("is an object literal with a property, also when parenthesized or asserted", () => {
    expect(verdicts("const a = { x: 1 };\nconst b = ({ x: 1 }) as const;")).toEqual([
      [true, false, true],
      [true, false, true],
    ]);
  });
  it("is a map built from an array literal of entries", () => {
    expect(verdicts('const a = new Map([["x", 1]]);')).toEqual([[false, true, true]]);
  });
  it("is neither an empty object, a map built from data, another class, nor a value", () => {
    const text = "const a = {};\nconst b = new Map(rows);\nconst c = new Set([1]);\nconst d = 1;";
    expect(verdicts(text)).toEqual(Array(4).fill([false, false, false]));
  });
});
