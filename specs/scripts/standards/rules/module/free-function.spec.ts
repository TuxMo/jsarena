import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../../../scripts/standards/allowlist/allowlist.ts";
import { FreeFunction } from "../../../../../scripts/standards/rules/module/free-function.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const allowlist = Allowlist.fromFile(
  fileURLToPath(
    new URL("../../../../../scripts/standards/allowlist/allowlist.json", import.meta.url),
  ),
);
const found = (text: string, path = "src/a.ts") =>
  new FreeFunction(allowlist).check(new SourceFile(path, text).parse()).lines();

describe("FreeFunction", () => {
  it("reports an exported function declaration", () => {
    expect(found("export function load() {}")).toEqual([
      expect.stringMatching(/^src\/a\.ts:1 free-function .*load/),
    ]);
  });

  it("reports an exported arrow function constant", () => {
    expect(found("export const load = () => 1;")).toHaveLength(1);
  });

  it("reports a module-level function that is not exported", () => {
    expect(found("function load() {}\nconst other = () => 1;")).toHaveLength(2);
  });

  it("reports an exported component name in a ts file", () => {
    expect(found("export const View = () => 1;")).toHaveLength(1);
  });

  it("reports a component that is not exported", () => {
    expect(found("const View = () => 1;", "src/view.tsx")).toHaveLength(1);
  });
});

describe("FreeFunction, continued", () => {
  it("reports a capitalised function that renders no JSX", () => {
    expect(found("export function Helper(x) {\n  return x + 1;\n}", "src/view.tsx")).toHaveLength(
      1,
    );
  });

  it("reports a use function that calls no hook", () => {
    expect(found("export const useThing = () => 1;")).toHaveLength(1);
  });

  it("accepts an exported component in a tsx file", () => {
    expect(found("export function View() {\n  return <div />;\n}", "src/view.tsx")).toEqual([]);
  });

  it("accepts an exported hook", () => {
    expect(found("export const useThing = () => useState(1);")).toEqual([]);
  });

  it("accepts class methods and a class", () => {
    expect(found("export class Thing {\n  load() {}\n}")).toEqual([]);
  });
});
