import { describe, expect, it } from "vitest";
import { NestedControl } from "../../../../scripts/standards/rules/nested-control.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) => new NestedControl().check(new SourceFile("src/a.ts", text).parse());

describe("NestedControl", () => {
  it("reports a control structure inside another at the inner line", () => {
    const text =
      "function run(items) {\n  for (const item of items) {\n    if (item) {\n    }\n  }\n}";
    expect(found(text).lines()).toEqual([expect.stringMatching(/^src\/a\.ts:3 nesting /)]);
  });

  it("reports a try nested inside a switch", () => {
    const text =
      "function run(a) {\n  switch (a) {\n    case 1:\n      try {\n      } catch {\n      }\n  }\n}";
    expect(found(text).lines()).toHaveLength(1);
  });

  it("accepts sibling control structures", () => {
    const text = "function run(a) {\n  if (a) {\n  }\n  while (a) {\n  }\n}";
    expect(found(text).isEmpty()).toBe(true);
  });

  it("does not count a control structure inside a nested function against the outer one", () => {
    const text =
      "function run(a) {\n  if (a) {\n    const inner = () => {\n      if (a) {\n      }\n    };\n  }\n}";
    expect(found(text).isEmpty()).toBe(true);
  });
});
