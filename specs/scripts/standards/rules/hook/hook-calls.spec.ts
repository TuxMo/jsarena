import { describe, expect, it } from "vitest";
import { HookCalls } from "../../../../../scripts/standards/rules/hook/hook-calls.ts";
import { NodeKinds } from "../../../../../scripts/standards/syntax/kinds/node-kinds.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const permits = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .nodes(NodeKinds.CALL)
    .map((call) => new HookCalls().permits(call));

describe("HookCalls", () => {
  it("permits a hook call and a method of an instance", () => {
    expect(permits("useState(1);\nengine.snapshot();")).toEqual([true, true]);
  });

  it("does not permit a plain function call", () => {
    expect(permits("transform(a);")).toEqual([false]);
  });

  it("does not permit a built-in method or a method of a global", () => {
    expect(permits("a.map(f);\nObject.freeze(a);")).toEqual([false, false]);
  });
});
