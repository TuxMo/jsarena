import { describe, expect, it } from "vitest";
import { ClassHeritage } from "../../../../../scripts/standards/syntax/classes/class-heritage.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const heritagesOf = (text: string) => {
  const parsed = new SourceFile("a.ts", text).parse();
  return parsed.classes().map((declaration) => new ClassHeritage(parsed, declaration));
};
describe("ClassHeritage specializes", () => {
  it("when the class extends another and adds no static member", () => {
    const text = "class A extends B {}\nclass C {}\nclass D extends B {\n  static d = 1;\n}";
    expect(heritagesOf(text).map((heritage) => heritage.specializes())).toEqual([
      true,
      false,
      false,
    ]);
  });
});
describe("ClassHeritage is exempt", () => {
  it("when it implements an interface or is abstract", () => {
    const text = "class A implements B {}\nabstract class C {}\nclass D {}";
    expect(heritagesOf(text).map((heritage) => heritage.isExempt())).toEqual([true, true, false]);
  });
  it("when it is an error subclass that passes data to its parent", () => {
    const text =
      "class A extends Error {}\nclass B extends DomainError {\n  constructor() {\n    super(1);\n  }\n}";
    expect(heritagesOf(text).map((heritage) => heritage.isExempt())).toEqual([true, true]);
  });
  it("when it extends an abstract class of the same file, not one declared elsewhere", () => {
    const text = "abstract class A {}\nclass B extends A {}\nclass C extends Elsewhere {}";
    expect(heritagesOf(text).map((heritage) => heritage.isExempt())).toEqual([true, true, false]);
  });
  it("not when an error subclass passes nothing, or the parent is not an error", () => {
    const text =
      "class A extends Error {\n  constructor() {\n    super();\n  }\n}\nclass B extends Base {}";
    expect(heritagesOf(text).map((heritage) => heritage.isExempt())).toEqual([false, false]);
  });
});
