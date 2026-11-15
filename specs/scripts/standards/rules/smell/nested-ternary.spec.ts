import { describe, expect, it } from "vitest";
import { NestedTernary } from "../../../../../scripts/standards/rules/smell/nested-ternary.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new NestedTernary().check(new SourceFile("src/a.ts", text).parse()).lines();

describe("NestedTernary", () => {
  it("reports a conditional inside the alternate of another", () => {
    expect(found("const x = a ? 1 : b ? 2 : 3;")).toHaveLength(1);
  });

  it("reports a conditional inside the test of another", () => {
    expect(found("const x = (a ? b : c) ? 2 : 3;")).toHaveLength(1);
  });

  it("accepts two separate conditionals and a single one", () => {
    expect(found("const x = a ? 1 : 2;\nconst y = b ? 3 : 4;")).toEqual([]);
  });
});
