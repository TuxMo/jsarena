import { describe, expect, it } from "vitest";
import { ChainDots } from "../../../../../scripts/standards/rules/smell/chain-dots.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const countOf = (expression: string) => {
  const file = new SourceFile("a.ts", `${expression};`).parse();
  return file.moduleMembers().map((member) => new ChainDots(file).count(member.anchor()));
};
describe("ChainDots counts", () => {
  it("one dot for a property of a plain variable and two for a chain", () => {
    expect(countOf("a.b")).toEqual([1]);
    expect(countOf("a.b.c")).toEqual([2]);
  });
  it("a call chain through objects dot by dot", () => {
    expect(countOf("a.b.c()")).toEqual([2]);
  });
});
describe("ChainDots does not count", () => {
  it("the first dot after this, a class, or a global", () => {
    expect(countOf("this.a")).toEqual([0]);
    expect(countOf("Thing.a")).toEqual([0]);
    expect(countOf("process.argv")).toEqual([0]);
  });
  it("a computed access or length", () => {
    expect(countOf("a[k]")).toEqual([0]);
    expect(countOf("a.length")).toEqual([0]);
  });
});
describe("ChainDots counts dots on call results", () => {
  it("one dot for each call result that is navigated", () => {
    expect(countOf("f().b")).toEqual([1]);
    expect(countOf("o.a().b().c()")).toEqual([3]);
  });
});
