import { describe, expect, it } from "vitest";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

describe("SourceFile", () => {
  it("reports its path", () => {
    expect(new SourceFile("src/a.ts", "").path()).toBe("src/a.ts");
  });

  it("numbers lines from one", () => {
    const file = new SourceFile("a.ts", "one\ntwo\nthree");
    expect(file.lineOf(0)).toBe(1);
    expect(file.lineOf(5)).toBe(2);
  });

  it("parses typescript with jsx in a tsx file", () => {
    const parsed = new SourceFile("view.tsx", "const view = <div />;").parse();
    expect(parsed.path()).toBe("view.tsx");
  });

  it("throws the parse error with the path when the text is not valid", () => {
    const file = new SourceFile("broken.ts", "const = ;");
    expect(() => file.parse()).toThrow(/^broken\.ts: /);
  });
});
