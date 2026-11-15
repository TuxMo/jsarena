import { describe, expect, it } from "vitest";
import { ElseKeyword } from "../../../../scripts/standards/rules/else-keyword.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) => new ElseKeyword().check(new SourceFile("src/a.ts", text).parse());

describe("ElseKeyword", () => {
  it("reports an else branch at its line", () => {
    const text = "if (a) {\n  b();\n} else {\n  c();\n}";
    expect(found(text).lines()).toEqual([expect.stringMatching(/^src\/a\.ts:3 else /)]);
  });

  it("reports an else-if chain once per branch", () => {
    const text = "if (a) {\n} else if (b) {\n} else {\n}";
    expect(found(text).lines()).toHaveLength(2);
  });

  it("accepts a guard clause", () => {
    expect(found("if (a) {\n  b();\n}\nc();").isEmpty()).toBe(true);
  });
});
