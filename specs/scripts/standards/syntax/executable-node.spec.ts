import { describe, expect, it } from "vitest";
import { ExecutableNode } from "../../../../scripts/standards/syntax/executable-node.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const executes = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .moduleMembers()
    .map((member) => new ExecutableNode(member.anchor()).executes());
describe("ExecutableNode", () => {
  it("executes as a command statement", () => {
    expect(executes("run();\nthrow a;")).toEqual([true, true]);
  });
  it("executes as a control structure", () => {
    expect(executes("if (a) {}\nwhile (a) {}")).toEqual([true, true]);
  });
  it("does not execute as a declaration", () => {
    expect(executes("let a;\nfunction f() {}\nclass A {}")).toEqual([false, false, false]);
  });
});
