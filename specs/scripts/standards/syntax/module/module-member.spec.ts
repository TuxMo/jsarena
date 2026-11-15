import { describe, expect, it } from "vitest";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const members = (text: string) => new SourceFile("a.ts", text).parse().moduleMembers();
const namesOf = (found: { name: string }[] | undefined) => found?.map((item) => item.name);

describe("ModuleMember", () => {
  it("knows whether it is exported", () => {
    const [plain, named, byDefault] = members("let a;\nexport let b;\nexport default 1;");
    expect(plain?.isExported()).toBe(false);
    expect(named?.isExported()).toBe(true);
    expect(byDefault?.isExported()).toBe(true);
  });

  it("finds a function declaration", () => {
    const [member] = members("export function load() {}");
    expect(namesOf(member?.functions())).toEqual(["load"]);
  });

  it("finds arrow and function-expression constants", () => {
    const [arrow, expression] = members("const a = () => 1;\nconst b = function () {};");
    expect(namesOf(arrow?.functions())).toEqual(["a"]);
    expect(namesOf(expression?.functions())).toEqual(["b"]);
  });

  it("finds a default-exported function", () => {
    const [member] = members("export default () => 1;");
    expect(member?.functions()).toHaveLength(1);
  });

  it("finds no function in a class, a type, or a re-export", () => {
    const [cls, alias, reexport] = members("class A {}\nexport type T = 1;\nexport { a };");
    expect([cls, alias, reexport].flatMap((member) => member?.functions() ?? [])).toEqual([]);
  });
});

describe("ModuleMember, continued", () => {
  it("lists constants that are not functions", () => {
    const [member] = members("export const limit = 5, run = () => 1;");
    expect(namesOf(member?.constants())).toEqual(["limit"]);
  });

  it("lists a class instance as a constant and a class expression as owned", () => {
    const [instance, expression] = members("export const a = new A();\nexport const B = class {};");
    expect(namesOf(instance?.constants())).toEqual(["a"]);
    expect(expression?.constants()).toEqual([]);
  });

  it("ignores a declaration without a value", () => {
    const [member] = members("export declare const a: number;");
    expect(member?.constants()).toEqual([]);
  });
});
