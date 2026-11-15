import { describe, expect, it } from "vitest";
import { NodeKinds } from "../../../../scripts/standards/syntax/kinds/node-kinds.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const parse = (text: string, path = "src/a.ts") => new SourceFile(path, text).parse();

describe("ParsedFile lists", () => {
  it("every function-like node", () => {
    const parsed = parse("function a() {}\nconst b = () => 1;\nconst c = function () {};");
    expect(parsed.functions()).toHaveLength(3);
  });

  it("class declarations and class expressions", () => {
    expect(parse("class A {}\nconst B = class {};").classes()).toHaveLength(2);
  });

  it("nodes of the requested kinds", () => {
    expect(parse("if (a) {}\nlet b;").nodes(new NodeKinds(["IfStatement"]))).toHaveLength(1);
  });

  it("top-level statements as module members", () => {
    expect(parse("let a;\nlet b;").moduleMembers()).toHaveLength(2);
  });
});

describe("ParsedFile answers", () => {
  it("the lines a node spans", () => {
    const parsed = parse("\nclass A {\n  a = 1;\n}\n");
    expect(parsed.classes().map((node) => parsed.lineCount(node))).toEqual([3]);
  });

  it("a violation at the line where a node starts", () => {
    const parsed = parse("let a;\nif (a) {}");
    const finding = { rule: "else", message: "m" };
    const nodes = parsed.nodes(new NodeKinds(["IfStatement"]));
    expect(nodes.map((node) => parsed.violation(node, finding).describe())).toEqual([
      "src/a.ts:2 else m",
    ]);
  });

  it("a file under specs with a spec suffix is a spec", () => {
    expect(parse("", "specs/a/b.browser.spec.tsx").isSpec()).toBe(true);
    expect(parse("", "specs/a.worker.spec.ts").isSpec()).toBe(true);
    expect(parse("", "specs/a.spec.ts").isSpec()).toBe(true);
  });

  it("a file under src is production whatever its name", () => {
    expect(parse("", "src/a.spec.ts").isSpec()).toBe(false);
    expect(parse("", "src/core/specs/helpers.ts").isSpec()).toBe(false);
    expect(parse("", "src/specs/a.spec.ts").isSpec()).toBe(false);
  });

  it("a file under specs without a spec suffix is production", () => {
    expect(parse("", "specs/helpers/a.ts").isSpec()).toBe(false);
  });
});
describe("ParsedFile reports", () => {
  it("a violation for the whole file at line 1", () => {
    const finding = { rule: "else", message: "m" };
    expect(parse("\n\nlet a;").fileViolation(finding).describe()).toBe("src/a.ts:1 else m");
  });
});
