import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../../scripts/standards/allowlist/allowlist.ts";
import { Rules } from "../../../../scripts/standards/rules/rules.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const allowlist = Allowlist.fromFile(
  fileURLToPath(new URL("../../../../scripts/standards/allowlist/allowlist.json", import.meta.url)),
);

const ruleIdsFor = (text: string, path = "src/a.ts") =>
  Rules.standard(allowlist)
    .check(new SourceFile(path, text).parse())
    .lines()
    .map((line) => line.split(" ")[1]);

const everyRuleText = [
  "// note",
  "export const LIMIT = 5;",
  "export function load(a, b, c, d) {",
  "  if (a) {",
  "    if (b) {",
  "    }",
  "  } else {",
  "  }",
  "  a();",
  "  a();",
  "  a();",
  "  a();",
  "}",
  "export class Big {",
  "  a = 1;",
  "  b = 2;",
  "  c = 3;",
  "}",
  "export function useThing(a) {",
  "  if (a) {",
  "  }",
  "}",
].join("\n");

const rejectedShapes: [string, string, string, string][] = [
  [
    "a class of stateless instance methods",
    "export class Util {\n  a(x: number) {\n    return x;\n  }\n  b(x: number) {\n    return x;\n  }\n}",
    "stateless-class",
    "src/a.ts",
  ],
  [
    "a production file named like a spec under src",
    "export const a = 1;\nexport function b() {}",
    "free-function",
    "src/a.spec.ts",
  ],
  [
    "a static-only class",
    "export class Util {\n  static a() {\n    return 1;\n  }\n}",
    "static-only-class",
    "src/a.ts",
  ],
  [
    "a class of static arrow fields",
    "export class C {\n  static readonly a = (x: number) => x;\n  static readonly b = (x: number) => x * 2;\n}",
    "static-only-class",
    "src/a.ts",
  ],
  [
    "an instance method beside static helpers",
    "export class W {\n  run(x: number) {\n    return W.a(x);\n  }\n  private static a(x: number) {\n    return x;\n  }\n}",
    "static-helper",
    "src/a.ts",
  ],
  [
    "a constructor beside static helpers",
    "export class W {\n  private constructor() {}\n  static a() {\n    return 1;\n  }\n}",
    "static-only-class",
    "src/a.ts",
  ],
  [
    "a field-only static holder that extends",
    'export class C extends B {\n  static readonly URL = "x";\n}',
    "static-only-class",
    "src/a.ts",
  ],
  [
    "a parenthesized lookup table",
    "export class A {\n  run(k) {\n    return ({ a: 1, b: 2 })[k];\n  }\n}",
    "lookup-map",
    "src/a.ts",
  ],
  [
    "an aliased lookup table",
    "export class A {\n  run(k) {\n    const t = { a: 1 };\n    return t[k];\n  }\n}",
    "lookup-map",
    "src/a.ts",
  ],
  [
    "a static map table",
    'export class A {\n  private static readonly T = new Map([["a", 1]]);\n  run() {}\n}',
    "lookup-map",
    "src/a.ts",
  ],
  [
    "a component that builds an element but returns something else",
    "export function Helper(x) {\n  const e = <div />;\n  return x + 1;\n}",
    "free-function",
    "src/a.tsx",
  ],
  ["a spec outside specs", "export {};", "spec-location", "src/a.spec.ts"],
  ["a namespace", "export namespace Util {\n  export const a = 1;\n}", "namespace", "src/a.ts"],
  [
    "a module-level instance",
    'export const table = new Map([["a", 1]]);',
    "raw-constant",
    "src/a.ts",
  ],
  ["an IIFE", "(() => {\n  run();\n})();", "module-statement", "src/a.ts"],
  ["a property assignment", "Thing.run = () => 1;", "module-statement", "src/a.ts"],
  ["a default-exported object", "export default { a: 1 };", "raw-constant", "src/a.ts"],
  [
    "a default-exported static-only class",
    "export default class {\n  static a() {\n    return 1;\n  }\n}",
    "static-only-class",
    "src/a.ts",
  ],
  [
    "a capitalised function that renders no JSX",
    "export function Helper(x) {\n  return x + 1;\n}",
    "free-function",
    "src/a.tsx",
  ],
  [
    "a use function that calls no hook",
    "export function useThing() {\n  return 1;\n}",
    "free-function",
    "src/a.ts",
  ],
  [
    "a function-valued static table",
    "export class A {\n  private static readonly HANDLERS = { a: () => 1 };\n}",
    "function-map",
    "src/a.ts",
  ],
  [
    "an object literal indexed by a code",
    "export class A {\n  run(code) {\n    return { a: 1, b: 2 }[code];\n  }\n}",
    "lookup-map",
    "src/a.ts",
  ],
  [
    "a static table indexed by a code",
    "export class A {\n  private static readonly TABLE = { a: 1 };\n  run(code) {\n    return A.TABLE[code];\n  }\n}",
    "lookup-map",
    "src/a.ts",
  ],
  [
    "a message chain",
    "export class A {\n  run() {\n    return this.first.second.third();\n  }\n}",
    "message-chain",
    "src/a.ts",
  ],
  [
    "a nested ternary",
    "export class A {\n  run(a, b) {\n    return a ? 1 : b ? 2 : 3;\n  }\n}",
    "nested-ternary",
    "src/a.ts",
  ],
];

describe("Rules", () => {
  it("applies every standard file rule to one file", () => {
    expect(new Set(ruleIdsFor(everyRuleText))).toEqual(
      new Set([
        "comment",
        "raw-constant",
        "free-function",
        "parameter-count",
        "nesting",
        "else",
        "statement-count",
        "field-count",
        "hook-logic",
        "static-only-class",
      ]),
    );
  });

  it("reports nothing for a compliant class", () => {
    expect(
      ruleIdsFor(
        "export class Thing {\n  private readonly source: Source;\n  constructor(source: Source) {\n    this.source = source;\n  }\n  load() {\n    return this.source.read();\n  }\n}",
      ),
    ).toEqual([]);
  });

  it("applies only the size and shape rules to a spec file", () => {
    expect(ruleIdsFor("export const a = 1;\nexport function b() {}", "specs/a.spec.ts")).toEqual(
      [],
    );
  });
});

const cases = rejectedShapes.map(([name, text, rule, path]) => ({ name, text, rule, path }));

describe("Rules rejected shapes", () => {
  it.each(cases)("reports $name", ({ text, rule, path }) => {
    expect(ruleIdsFor(text, path)).toContain(rule);
  });
});
