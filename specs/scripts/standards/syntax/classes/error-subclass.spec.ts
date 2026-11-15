import { describe, expect, it } from "vitest";
import { ErrorSubclass } from "../../../../../scripts/standards/syntax/classes/error-subclass.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const existsIn = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .classes()
    .map((declaration) => new ErrorSubclass(declaration).exists());
describe("ErrorSubclass exists", () => {
  it("when an error class has no constructor or passes data to super", () => {
    const text =
      "class A extends Error {}\nclass B extends DomainError {\n  constructor() {\n    super(1);\n  }\n}";
    expect(existsIn(text)).toEqual([true, true]);
  });
  it("not when it passes nothing, or the parent is not an error", () => {
    const text =
      "class A extends Error {\n  constructor() {\n    super();\n  }\n}\nclass B extends Base {}";
    expect(existsIn(text)).toEqual([false, false]);
  });
});
