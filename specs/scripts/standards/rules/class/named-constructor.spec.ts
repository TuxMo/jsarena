import { describe, expect, it } from "vitest";
import { NamedConstructor } from "../../../../../scripts/standards/rules/class/named-constructor.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const parse = (text: string) => new SourceFile("a.ts", text).parse();
const creations = (text: string) =>
  parse(text)
    .moduleMembers()
    .flatMap((member) => member.constants())
    .map((declared) => new NamedConstructor("W").creates(declared.node));
const factories = (text: string) =>
  parse(text)
    .functions()
    .map((node) => new NamedConstructor("W").returnsOnly(node));
describe("NamedConstructor creates", () => {
  it("a new instance of its class, also parenthesized", () => {
    expect(creations("const a = new W(1);\nconst b = (new W(1));")).toEqual([true, true]);
  });
  it("nothing else", () => {
    expect(creations("const a = new Other();\nconst b = 1;\nconst c = W;")).toEqual([
      false,
      false,
      false,
    ]);
  });
});
describe("NamedConstructor without a name", () => {
  it("creates nothing, not even a new instance of an expression", () => {
    const nodes = parse("const a = new (make())();")
      .moduleMembers()
      .flatMap((member) => member.constants());
    expect(nodes.map((declared) => new NamedConstructor("").creates(declared.node))).toEqual([
      false,
    ]);
  });
});
describe("NamedConstructor returnsOnly", () => {
  it("a function whose every return is a new instance", () => {
    expect(factories("function f(a) {\n  return new W(a);\n}\nconst g = () => new W();")).toEqual([
      true,
      true,
    ]);
  });
  it("not a function that returns something else, or returns nothing", () => {
    const text = "function f(a) {\n  return a;\n}\nfunction g() {}";
    expect(factories(text)).toEqual([false, false]);
  });
  it("not a function that creates an instance but returns another value", () => {
    expect(factories("function f(a) {\n  new W();\n  return a;\n}")).toEqual([false]);
  });
});
