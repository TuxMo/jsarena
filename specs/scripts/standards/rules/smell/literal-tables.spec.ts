import { describe, expect, it } from "vitest";
import { LiteralTables } from "../../../../../scripts/standards/rules/smell/literal-tables.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const tablesIn = (text: string) => new LiteralTables(new SourceFile("a.ts", text).parse());
const verdictsFor = (text: string, name: string) => {
  const parsed = new SourceFile("a.ts", text).parse();
  const tables = new LiteralTables(parsed);
  const constants = parsed.moduleMembers().flatMap((member) => member.constants());
  return constants
    .filter((declared) => declared.name === name)
    .map((declared) => tables.isTable(declared.node));
};
describe("LiteralTables objects", () => {
  it("lists object literals held by module constants and by fields of any kind", () => {
    const text = "const a = { x: 1 };\nclass A {\n  s = { y: 1 };\n  static t = ({ z: 1 });\n}";
    expect(tablesIn(text).objects()).toHaveLength(3);
  });
  it("leaves out values that are not object literals", () => {
    expect(tablesIn("const a = 1;\nclass A {\n  s = [1];\n}").objects()).toEqual([]);
  });
});
describe("LiteralTables maps", () => {
  it("lists fields bound to a map literal", () => {
    const text = 'class A {\n  static m = new Map([["a", 1]]);\n  n = new Map(rows);\n}';
    expect(tablesIn(text).maps()).toHaveLength(1);
  });
});
describe("LiteralTables isTable", () => {
  const text = "const t = { a: 1 };\nconst u = t;\nconst v = { b: 1 };\nconst w = other;";
  it("accepts a literal and an alias of a name bound to a literal", () => {
    expect(verdictsFor(text, "u")).toEqual([true]);
    expect(verdictsFor(text, "v")).toEqual([true]);
  });
  it("rejects a name bound to something else", () => {
    expect(verdictsFor(text, "w")).toEqual([false]);
  });
  it("accepts a member named like a table field", () => {
    const member = "class A {\n  static T = { a: 1 };\n}\nconst x = this.T;";
    expect(verdictsFor(member, "x")).toEqual([true]);
  });
});
