import { describe, expect, it } from "vitest";
import { ClassName } from "../../../../../scripts/standards/syntax/classes/class-name.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const namesIn = (text: string) => {
  const parsed = new SourceFile("a.ts", text).parse();
  return parsed.classes().map((declaration) => new ClassName(parsed, declaration).value());
};
describe("ClassName", () => {
  it("is the identifier of a class declaration or a named class expression", () => {
    expect(namesIn("class A {}\nconst B = class C {};")).toEqual(["A", "C"]);
  });
  it("is the name an anonymous class expression is bound to, also when parenthesized", () => {
    expect(namesIn("const D = class {};\nconst E = (class {});")).toEqual(["D", "E"]);
  });
  it("is empty for a class bound to nothing", () => {
    expect(namesIn("export default class {}\nmake(class {});")).toEqual(["", ""]);
  });
});
