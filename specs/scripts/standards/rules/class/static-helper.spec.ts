import { describe, expect, it } from "vitest";
import { StaticHelper } from "../../../../../scripts/standards/rules/class/static-helper.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new StaticHelper().check(new SourceFile("src/a.ts", text).parse()).lines();
describe("StaticHelper reports", () => {
  it("a static arrow field beside an instance method", () => {
    const text = "class W {\n  run() {}\n  static readonly a = (x) => x;\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("a static method that does not return a new instance", () => {
    expect(found("class W {\n  run() {}\n  static a(x) {\n    return x;\n  }\n}")).toHaveLength(1);
  });
  it("a private static method", () => {
    expect(found("class W {\n  run() {}\n  private static a() {}\n}")).toHaveLength(1);
  });
});
describe("StaticHelper reports other statics", () => {
  it("a static block", () => {
    expect(found("class W {\n  run() {}\n  static {\n    go();\n  }\n}")).toHaveLength(1);
  });
  it("a public static constant", () => {
    expect(found('class W {\n  run() {}\n  static readonly URL = "x";\n}')).toHaveLength(1);
  });
  it("a static method that creates another class", () => {
    const text = "class W {\n  run() {}\n  static a() {\n    return new Other();\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("a static method that creates an instance but returns something else", () => {
    const text = "class W {\n  run() {}\n  static a(x) {\n    new W();\n    return x + 1;\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
});
describe("StaticHelper reports evasions", () => {
  it("a static method of an anonymous class that creates through an expression", () => {
    const text =
      "export default class {\n  static a() {\n    return new (make())();\n  }\n  run() {}\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("private static state that is not readonly", () => {
    const text =
      "class W {\n  private static current = 0;\n  next() {\n    return W.current++;\n  }\n}";
    expect(found(text)).toHaveLength(1);
  });
  it("a private static field with a hash name that is not readonly", () => {
    expect(found("class W {\n  static #count = 0;\n  run() {}\n}")).toHaveLength(1);
  });
});
describe("StaticHelper accepts", () => {
  it("a named constructor of a class expression bound to a name", () => {
    const text = "const U = class {\n  static of() {\n    return new U();\n  }\n  run() {}\n};";
    expect(found(text)).toEqual([]);
  });
  it("a named constructor of a named class expression", () => {
    const text =
      "export const V = class U {\n  static of() {\n    return new U();\n  }\n  run() {}\n};";
    expect(found(text)).toEqual([]);
  });
  it("a named constructor that returns a new instance", () => {
    expect(found("class W {\n  static of(a) {\n    return new W(a);\n  }\n}")).toEqual([]);
  });
  it("a named instance and a private constant", () => {
    const text =
      "class W {\n  static readonly ORIGIN = new W(0);\n  private static readonly LIMIT = 5;\n  static readonly #hidden = 1;\n}";
    expect(found(text)).toEqual([]);
  });
});
describe("StaticHelper and the React error boundary hook", () => {
  const boundary = (parent: string, method: string) =>
    `class W extends ${parent} {\n  static ${method}() {\n    return { broken: true };\n  }\n  render() {}\n}`;
  it("accepts getDerivedStateFromError on a class that extends Component", () => {
    expect(found(boundary("Component", "getDerivedStateFromError"))).toEqual([]);
  });
  it("reports getDerivedStateFromError on a class that does not extend Component", () => {
    expect(found(boundary("Base", "getDerivedStateFromError"))).toHaveLength(1);
  });
  it("reports another static method on a class that extends Component", () => {
    expect(found(boundary("Component", "build"))).toHaveLength(1);
  });
});
