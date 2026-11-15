import { describe, expect, it } from "vitest";
import { StaticOnlyClass } from "../../../../../scripts/standards/rules/class/static-only-class.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new StaticOnlyClass().check(new SourceFile("src/a.ts", text).parse()).lines();
describe("StaticOnlyClass reports", () => {
  it("a class of static methods", () => {
    expect(found("class A {\n  static a() {}\n  static b() {}\n}")).toHaveLength(1);
  });
  it("a class of a static block", () => {
    expect(found("class A {\n  static {\n    run();\n  }\n}")).toHaveLength(1);
  });
  it("a default-exported class expression of static methods", () => {
    expect(found("export default class {\n  static a() {}\n}")).toHaveLength(1);
  });
  it("a class of static arrow fields", () => {
    const text =
      "export class C {\n  static readonly a = (x) => x;\n  static b = function () {};\n}";
    expect(found(text)).toHaveLength(1);
  });
});
describe("StaticOnlyClass reports holders", () => {
  it("a class of static fields only", () => {
    const text =
      'export class C {\n  static readonly URL = "x";\n  static readonly TABLE = [1, 2];\n}';
    expect(found(text)).toHaveLength(1);
  });
  it("a class of static fields only that extends another class", () => {
    expect(found("export class C extends B {\n  static readonly URL = 1;\n}")).toHaveLength(1);
  });
  it("a subclass holding a named instance of itself beside another static", () => {
    const text =
      'class C extends B {\n  static readonly A = new C("a");\n  static readonly B = 1;\n}';
    expect(found(text)).toHaveLength(1);
  });
  it("a subclass holding named instances of another class", () => {
    expect(found('class C extends B {\n  static readonly A = new B("a");\n}')).toHaveLength(1);
  });
});
describe("StaticOnlyClass reports classes without behaviour", () => {
  it("a class of a constructor and static helpers", () => {
    const text = "class A {\n  private constructor() {}\n  static a() {}\n  static b() {}\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("a class of a constructor and data fields", () => {
    expect(found("class D {\n  constructor(public a, public b) {}\n}")).toHaveLength(1);
  });
  it("an empty class that extends nothing", () => {
    expect(found("class A {}")).toHaveLength(1);
  });
});
describe("StaticOnlyClass accepts", () => {
  it("a class with an instance method and a static factory", () => {
    expect(found("class A {\n  static of() {}\n  run() {}\n}")).toEqual([]);
  });
  it("a class with an accessor or an instance function field", () => {
    expect(
      found("class A {\n  get a() {\n    return 1;\n  }\n}\nclass B {\n  run = () => 1;\n}"),
    ).toEqual([]);
  });
  it("an abstract class with an abstract method", () => {
    expect(found("abstract class A {\n  abstract run(): void;\n}")).toEqual([]);
  });
  it("a subclass whose static members are named instances of itself", () => {
    const text =
      'class C extends B {\n  static readonly A = new C("a");\n  static readonly D = new C("d");\n}';
    expect(found(text)).toEqual([]);
  });
  it("a subclass that adds no static member", () => {
    expect(
      found(
        "class E extends Error {}\nclass F extends Error {\n  constructor(m) {\n    super(m);\n  }\n}",
      ),
    ).toEqual([]);
  });
});
