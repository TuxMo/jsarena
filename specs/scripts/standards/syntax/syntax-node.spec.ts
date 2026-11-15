import { describe, expect, it } from "vitest";
import { NodeKinds } from "../../../../scripts/standards/syntax/kinds/node-kinds.ts";
import { NodePart } from "../../../../scripts/standards/syntax/node-part.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const firstOf = (
  text: string,
  kinds = new NodeKinds(["VariableDeclaration", "FunctionDeclaration"]),
) => new SourceFile("a.ts", text).parse().nodes(kinds)[0];

describe("SyntaxNode", () => {
  it("reports where it starts and ends", () => {
    const node = firstOf("const one = 1;");
    expect([node?.start(), node?.end()]).toEqual([0, 14]);
  });

  it("matches any of the given types", () => {
    const node = firstOf("let a;");
    expect(node?.isOneOf(["Other", "VariableDeclaration"])).toBe(true);
    expect(node?.isOneOf(["Other"])).toBe(false);
  });

  it("reads a primitive part as text and a missing one as empty", () => {
    const node = firstOf("const one = 1;");
    expect(node?.textOf(NodePart.KIND)).toBe("const");
    expect(node?.textOf(NodePart.KEY)).toBe("");
  });

  it("reads a boolean part as a flag", () => {
    const node = firstOf("class A { static a = 1; }", new NodeKinds(["PropertyDefinition"]));
    expect(node?.flag(NodePart.STATIC)).toBe(true);
    expect(node?.flag(NodePart.COMPUTED)).toBe(false);
  });

  it("names a child by its identifier", () => {
    const node = firstOf("function load() {}");
    expect(node?.nameOf(NodePart.ID)).toBe("load");
    expect(node?.nameOf(NodePart.KEY)).toBe("");
  });
});

describe("SyntaxNode traversal", () => {
  it("lists node children and skips values that are not nodes", () => {
    const children = firstOf("let a = /x/g;")?.children();
    expect(children).toHaveLength(1);
  });

  it("lists every descendant", () => {
    const kinds = firstOf("let a = 1;")?.descendants();
    expect(kinds).toHaveLength(3);
  });

  it("stops at a scope boundary but still lists the boundary node", () => {
    const text = "const a = () => { const b = () => { let hidden = 1; }; };";
    const own = firstOf(text, new NodeKinds(["ArrowFunctionExpression"]))?.ownDescendants();
    expect(own?.filter((node) => NodeKinds.FUNCTION.contains(node))).toHaveLength(1);
    expect(
      own?.filter((node) => new NodeKinds(["VariableDeclaration"]).contains(node)),
    ).toHaveLength(1);
  });
});
