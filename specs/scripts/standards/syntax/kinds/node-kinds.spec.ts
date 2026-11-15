import { describe, expect, it } from "vitest";
import { NodeKinds } from "../../../../../scripts/standards/syntax/kinds/node-kinds.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const nodesOf = (kinds: NodeKinds) =>
  new SourceFile("a.ts", "if (a) {}\nlet b;").parse().nodes(kinds);

describe("NodeKinds", () => {
  it("contains a node of one of its kinds", () => {
    expect(nodesOf(new NodeKinds(["IfStatement"]))).toHaveLength(1);
  });

  it("does not contain a node of another kind", () => {
    expect(nodesOf(new NodeKinds(["WhileStatement"]))).toEqual([]);
  });

  it("joins with another set of kinds", () => {
    const joined = new NodeKinds(["IfStatement"]).plus(new NodeKinds(["VariableDeclaration"]));
    expect(nodesOf(joined)).toHaveLength(2);
  });
});
