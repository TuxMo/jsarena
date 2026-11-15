import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../../../scripts/standards/allowlist/allowlist.ts";
import { HookBinding } from "../../../../../scripts/standards/rules/hook/hook-binding.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const allowlist = Allowlist.fromFile(
  fileURLToPath(
    new URL("../../../../../scripts/standards/allowlist/allowlist.json", import.meta.url),
  ),
);

const found = (text: string) =>
  new HookBinding(allowlist).check(new SourceFile("src/a.ts", text).parse()).lines();

describe("HookBinding accepts", () => {
  it("a hook that only calls and returns", () => {
    expect(found("export function useThing() {\n  const a = useState(1);\n  return a;\n}")).toEqual(
      [],
    );
  });

  it("hook calls and methods on a class instance", () => {
    const text =
      "export function useThing() {\n  const engine = useMemo(() => new Engine(), []);\n  return engine.snapshot();\n}";
    expect(found(text)).toEqual([]);
  });

  it("a qualified hook call", () => {
    expect(found("export const useThing = () => React.useState(1);")).toEqual([]);
  });

  it("logic in a function that is not a hook", () => {
    expect(found("export function load(a) {\n  if (a) {\n  }\n}")).toEqual([]);
  });

  it("logic in a hook that is not exported", () => {
    expect(found("function useThing(a) {\n  if (a) {\n  }\n}")).toEqual([]);
  });
});

describe("HookBinding reports", () => {
  it("an if inside a hook at its line", () => {
    const text = "export function useThing(a) {\n  if (a) {\n    return 1;\n  }\n}";
    expect(found(text)).toEqual([expect.stringMatching(/^src\/a\.ts:2 hook-logic /)]);
  });

  it("a conditional, a logical, and a binary expression", () => {
    const text = "export const useThing = (a) => [a ? 1 : 2, a || 3, a + 1];";
    expect(found(text)).toHaveLength(3);
  });

  it.each([
    ["an array method", "export const useThing = (a) => a.toSorted();"],
    ["a push", "export const useThing = (a) => a.push(1);"],
    ["a string method", "export const useThing = (a) => a.trim();"],
    ["a call on a global", "export const useThing = (a) => Object.entries(a);"],
    ["a plain function call", "export function useThing() {\n  return transform(useState(1));\n}"],
    ["an await", "export const useThing = async (a) => await a;"],
    ["optional chaining", "export const useThing = (a) => a?.b;"],
  ])("%s", (_name, text) => {
    expect(found(text)).toHaveLength(1);
  });

  it("logic inside a callback passed by the hook", () => {
    const text =
      "export const useThing = (a) => useEffect(() => {\n  for (const b of a) {\n  }\n}, []);";
    expect(found(text)).toHaveLength(1);
  });
});
