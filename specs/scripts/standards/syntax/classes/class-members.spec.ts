import { describe, expect, it } from "vitest";
import { ClassMembers } from "../../../../../scripts/standards/syntax/classes/class-members.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const membersOf = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .classes()
    .map((node) => new ClassMembers(node));
describe("ClassMembers lists", () => {
  it("every member of the class body", () => {
    const [members] = membersOf("class A {\n  a = 1;\n  b() {}\n  static c = 2;\n}");
    expect(members?.all()).toHaveLength(3);
  });
  it("the static members and static blocks", () => {
    const [members] = membersOf(
      "class A {\n  a = 1;\n  static b() {}\n  static {\n    run();\n  }\n}",
    );
    expect(members?.statics()).toHaveLength(2);
  });
});
describe("ClassMembers behaviour", () => {
  it("is shown by an instance method, an accessor, or an instance function field", () => {
    const text =
      "class A {\n  a() {}\n}\nclass B {\n  get b() {\n    return 1;\n  }\n}\nclass C {\n  c = () => 1;\n}";
    expect(membersOf(text).map((members) => members.hasBehaviour())).toEqual([true, true, true]);
  });
  it("is shown by an abstract method", () => {
    expect(membersOf("abstract class A {\n  abstract a(): void;\n}")[0]?.hasBehaviour()).toBe(true);
  });
  it("is not shown by a constructor, a data field, or a static method", () => {
    const text =
      "class A {\n  constructor() {}\n}\nclass B {\n  b = 1;\n}\nclass C {\n  static c() {}\n}";
    expect(membersOf(text).map((members) => members.hasBehaviour())).toEqual([false, false, false]);
  });
});
describe("ClassMembers lists members", () => {
  it("the instance fields and not the static ones or methods", () => {
    const text = "class A {\n  a = 1;\n  static b = 2;\n  c() {}\n}";
    expect(membersOf(text)[0]?.instanceFields()).toHaveLength(1);
  });
  it("the constructors", () => {
    const text = "class A {\n  constructor() {}\n  a() {}\n}";
    expect(membersOf(text)[0]?.constructors()).toHaveLength(1);
  });
});
