import { describe, expect, it } from "vitest";
import { Bound } from "../../../../../scripts/standards/rules/limit/bound.ts";
import { Counted } from "../../../../../scripts/standards/rules/limit/counted.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const verdicts = (amount: number) =>
  new SourceFile("a.ts", "let a;")
    .parse()
    .moduleMembers()
    .map((member) => new Counted(member.anchor(), amount).within(new Bound("size", 2)));
describe("Counted", () => {
  it("is within a bound that allows its amount", () => {
    expect(verdicts(2)).toEqual([true]);
  });
  it("is not within a bound that does not allow its amount", () => {
    expect(verdicts(3)).toEqual([false]);
  });
});
