import { describe, expect, it } from "vitest";
import { ClassState } from "../../../../../scripts/standards/syntax/classes/class-state.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const existsIn = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .classes()
    .map((declaration) => new ClassState(declaration).exists());
describe("ClassState exists", () => {
  it("for a constructor parameter or a parameter property", () => {
    const text = "class A {\n  constructor(a) {}\n}\nclass B {\n  constructor(private b) {}\n}";
    expect(existsIn(text)).toEqual([true, true]);
  });
  it("for a field that is not a literal or has no value", () => {
    expect(existsIn("class A {\n  a = make();\n}\nclass B {\n  b: number;\n}")).toEqual([
      true,
      true,
    ]);
  });
});
describe("ClassState does not exist", () => {
  it("for no constructor parameter and only literal fields", () => {
    const text = 'class A {\n  a = 1;\n  b = "x";\n  constructor() {}\n}\nclass C {}';
    expect(existsIn(text)).toEqual([false, false]);
  });
});
