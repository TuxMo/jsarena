import { describe, expect, it } from "vitest";
import { TableNames } from "../../../../../scripts/standards/rules/smell/table-names.ts";
import { NodeKinds } from "../../../../../scripts/standards/syntax/kinds/node-kinds.ts";
import { NodePart } from "../../../../../scripts/standards/syntax/node-part.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const STATEMENT = new NodeKinds(["ExpressionStatement"]);
const refersIn = (text: string) => {
  const parsed = new SourceFile("a.ts", text).parse();
  const names = new TableNames(parsed);
  const statements = parsed.nodes(STATEMENT);
  const read = statements.flatMap((statement) => statement.members(NodePart.EXPRESSION));
  return read.map((node) => names.refers(node));
};
describe("TableNames refers", () => {
  it("to a variable bound to a table and to one alias of it", () => {
    expect(refersIn("const t = { a: 1 };\nconst u = t;\nt;\nu;\n(u as T);")).toEqual([
      true,
      true,
      true,
    ]);
  });
  it("to a field bound to a table, read through this", () => {
    const text = "class A {\n  T = { a: 1 };\n  run() {\n    this.T;\n  }\n}";
    expect(refersIn(text)).toEqual([true]);
  });
  it("not to a name bound to other values", () => {
    expect(refersIn("const t = 1;\nt;\nother;")).toEqual([false, false]);
  });
});
