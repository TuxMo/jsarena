import { describe, expect, it } from "vitest";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";
import { Unwrapped } from "../../../../scripts/standards/syntax/unwrapped.ts";

const coresOf = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .moduleMembers()
    .flatMap((member) => member.constants())
    .flatMap((declared) => new Unwrapped(declared.node).core());
describe("Unwrapped", () => {
  it("is the node itself when nothing wraps it", () => {
    expect(coresOf("const a = 1;").map((core) => core.end())).toEqual([11]);
  });
  it("is the innermost node under parentheses, assertions, and non-null marks", () => {
    const [core] = coresOf("const a = ((1 as number)!) satisfies number;");
    expect([core?.start(), core?.end()]).toEqual([12, 13]);
  });
});
