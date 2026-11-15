import { describe, expect, it } from "vitest";
import { StatelessClass } from "../../../../../scripts/standards/rules/class/stateless-class.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new StatelessClass().check(new SourceFile("src/a.ts", text).parse()).lines();
describe("StatelessClass reports", () => {
  it("a class of instance methods that need no state", () => {
    const text = "class Util {\n  a(x) {\n    return x;\n  }\n  b(x) {\n    return x;\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("a class of one method that adds its arguments", () => {
    const text = "class Adder {\n  add(a, b) {\n    return a + b;\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("a class of getters that return constants", () => {
    const text =
      'class Urls {\n  get api() {\n    return "a";\n  }\n  get cdn() {\n    return "b";\n  }\n}';
    expect(found(text)).toHaveLength(1);
  });
  it("a class of constant fields and a method", () => {
    const text =
      "class K {\n  readonly a = 1;\n  readonly b = 2;\n  describe() {\n    return 1;\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
});
describe("StatelessClass reports subclasses", () => {
  it("a subclass that only passes constants to its parent", () => {
    const text = 'class C extends Kinds {\n  constructor() {\n    super(["Call"]);\n  }\n}';
    expect(found(text)).toHaveLength(1);
  });
  it("a subclass of a class that is not an error", () => {
    expect(found("class C extends Base {}")).toHaveLength(1);
  });
  it("an error subclass that passes nothing to its parent", () => {
    const text = "class Boom extends Error {\n  constructor() {\n    super();\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
});
describe("StatelessClass accepts state", () => {
  it("a collaborator field", () => {
    const text =
      "class A {\n  private readonly dots = new Dots();\n  run() {\n    return 1;\n  }\n}";
    expect(found(text)).toEqual([]);
  });
  it("a constructor parameter or a parameter property", () => {
    const text =
      "class A {\n  constructor(x) {}\n  run() {}\n}\nclass B {\n  constructor(private x) {}\n  run() {}\n}";
    expect(found(text)).toEqual([]);
  });
  it("a field without an initialiser", () => {
    expect(found("class A {\n  private x: number;\n  run() {}\n}")).toEqual([]);
  });
});
describe("StatelessClass accepts exemptions", () => {
  it("a class that implements an interface", () => {
    expect(found("class A implements Rule {\n  run() {}\n}")).toEqual([]);
  });
  it("a state subclass of an abstract class declared in the same file", () => {
    const text =
      'abstract class S {\n  abstract label(): string;\n}\nclass Open extends S {\n  label() {\n    return "open";\n  }\n}';
    expect(found(text)).toEqual([]);
  });
  it("an abstract class", () => {
    expect(found("abstract class A {\n  abstract run(): void;\n}")).toEqual([]);
  });
  it("an error subclass that passes data to its parent", () => {
    const text =
      "class E extends Error {}\nclass F extends TypeError {\n  constructor() {\n    super(`bad`);\n  }\n}";
    expect(found(text)).toEqual([]);
  });
});
describe("StatelessClass leaves to the static-only rule", () => {
  it("a class without instance behaviour", () => {
    expect(found("class A {\n  static a() {}\n}\nclass B {}")).toEqual([]);
  });
});
