import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../../../scripts/standards/allowlist/allowlist.ts";
import { RawConstant } from "../../../../../scripts/standards/rules/module/raw-constant.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const allowlist = Allowlist.fromFile(
  fileURLToPath(
    new URL("../../../../../scripts/standards/allowlist/allowlist.json", import.meta.url),
  ),
);
const found = (text: string, path = "src/a.ts") =>
  new RawConstant(allowlist).check(new SourceFile(path, text).parse()).lines();

describe("RawConstant", () => {
  it("reports an exported number, object, and call result", () => {
    const text =
      "export const LIMIT = 5;\nexport const MAP = { a: 1 } as const;\nexport const shape = exact({});";
    expect(found(text)).toHaveLength(3);
  });

  it("reports at the line of the constant with its name", () => {
    expect(found("\nexport const LIMIT = 5;")).toEqual([
      expect.stringMatching(/^src\/a\.ts:2 raw-constant .*LIMIT/),
    ]);
  });

  it("reports a module-level class instance, even when exported", () => {
    const text = "export const a = new Thing();\nconst b = new Map();";
    expect(found(text)).toHaveLength(2);
  });

  it("reports a default-exported object and call result", () => {
    expect(found("export default { a: 1 };")).toHaveLength(1);
    expect(found("export default make();")).toHaveLength(1);
  });

  it("accepts a type, an exported function, a class expression, and a default-exported name", () => {
    const text =
      "export type T = 1;\nexport const f = () => 1;\nexport const C = class {};\nexport default f;";
    expect(found(text)).toEqual([]);
  });
});

describe("RawConstant, continued", () => {
  it("reports a module-level constant that is not exported", () => {
    const text = 'const LIMIT = 5;\nconst NAMES = ["a"];\nconst SHAPE = { a: 1 };';
    expect(found(text)).toEqual([
      expect.stringMatching(/^src\/a\.ts:1 raw-constant .*LIMIT/),
      expect.stringMatching(/^src\/a\.ts:2 raw-constant .*NAMES/),
      expect.stringMatching(/^src\/a\.ts:3 raw-constant .*SHAPE/),
    ]);
  });

  it("accepts a non-exported function, and types", () => {
    const text = "const f = () => 1;\ntype T = 1;\ninterface I {}\nexport default class {}";
    expect(found(text)).toEqual([]);
  });

  it("accepts a constant declared inside a class method", () => {
    expect(found("export class A {\n  run() {\n    const limit = 5;\n  }\n}")).toEqual([]);
  });
});
describe("RawConstant table declarations", () => {
  const schema = "src/server/db/schema/player.ts";
  const table = 'export const players = sqliteTable("players", {});';
  it("accepts a sqliteTable declaration under the schema folder", () => {
    expect(found(table, schema)).toEqual([]);
  });
  it("reports a sqliteTable declaration outside the schema folder", () => {
    expect(found(table, "src/server/db/other.ts")).toHaveLength(1);
  });
  it("reports another constant under the schema folder", () => {
    expect(found('export const LIMIT = 5;\nexport const x = other("a");', schema)).toHaveLength(2);
  });
});
describe("RawConstant entry point default export", () => {
  const entry = "src/server/entry/worker.ts";
  it("accepts the default-exported instance of the Worker entry", () => {
    expect(found("export default new Composition().application();", entry)).toEqual([]);
  });
  it("reports the default export of any other file", () => {
    expect(found("export default new Composition().application();")).toHaveLength(1);
  });
  it("reports a named constant in the Worker entry", () => {
    expect(found("export const app = new Composition();", entry)).toHaveLength(1);
  });
});
