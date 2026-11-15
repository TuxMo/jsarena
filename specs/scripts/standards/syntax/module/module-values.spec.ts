import { describe, expect, it } from "vitest";
import { ModuleValues } from "../../../../../scripts/standards/syntax/module/module-values.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const valuesOf = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .moduleMembers()
    .flatMap((member) => new ModuleValues(member.anchor()).all().map((value) => value.name));
describe("ModuleValues", () => {
  it("lists each initialised declarator of a variable declaration", () => {
    expect(valuesOf("export const a = 1, b = 2;\nlet c;")).toEqual(["a", "b"]);
  });
  it("lists a function declaration by its name", () => {
    expect(valuesOf("export function run() {}")).toEqual(["run"]);
  });
  it("lists a default-exported value as default", () => {
    expect(valuesOf("export default { a: 1 };")).toEqual(["default"]);
  });
  it("skips a default-exported class and a default-exported name", () => {
    expect(valuesOf("export default class {}")).toEqual([]);
    expect(valuesOf("const a = 1;\nexport default a;")).toEqual(["a"]);
  });
});
