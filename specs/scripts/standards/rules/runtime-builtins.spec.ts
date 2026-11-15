import { describe, expect, it } from "vitest";
import { RuntimeBuiltins } from "../../../../scripts/standards/rules/runtime-builtins.ts";
import { NodeKinds } from "../../../../scripts/standards/syntax/kinds/node-kinds.ts";

import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const builtins = new RuntimeBuiltins(globalThis);
const globalReferences = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .nodes(NodeKinds.IDENTIFIER)
    .map((node) => builtins.isGlobalReference(node));

describe("RuntimeBuiltins of another scope", () => {
  it("knows only the globals of that scope", () => {
    const scoped = new RuntimeBuiltins({ engine: 1 });
    expect([scoped.hasGlobal("engine"), scoped.hasGlobal("Object")]).toEqual([true, false]);
  });
});
describe("RuntimeBuiltins", () => {
  it("knows the globals of the runtime", () => {
    expect(builtins.hasGlobal("Object")).toBe(true);
    expect(builtins.hasGlobal("engine")).toBe(false);
  });

  it("knows the methods of built-in prototypes", () => {
    expect(builtins.hasMethod("toSorted")).toBe(true);
    expect(builtins.hasMethod("trim")).toBe(true);
    expect(builtins.hasMethod("snapshot")).toBe(false);
  });
  it("tells a reference to a global from other nodes", () => {
    expect(globalReferences("process;\nengine;\n1;")).toEqual([true, false]);
  });
});
