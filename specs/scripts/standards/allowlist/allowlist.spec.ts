import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../../scripts/standards/allowlist/allowlist.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const allowlist = Allowlist.fromFile(
  fileURLToPath(new URL("../../../../scripts/standards/allowlist/allowlist.json", import.meta.url)),
);

const permitted = (text: string, path: string) => {
  const members = new SourceFile("a.tsx", text).parse().moduleMembers();
  const [declared] = members.flatMap((member) => member.functions());
  return declared !== undefined && allowlist.permits(path, declared);
};

const view = "export function View() {\n  return <div />;\n}";
const hook = "export const useThing = () => useState(1);";

describe("Allowlist components", () => {
  it("permits a capitalised function that renders JSX in a tsx file", () => {
    expect(permitted(view, "src/app/view.tsx")).toBe(true);
  });

  it("does not permit a component name in a ts file", () => {
    expect(permitted(view, "src/app/view.ts")).toBe(false);
  });

  it("does not permit a lowercase name in a tsx file", () => {
    expect(permitted(view.replace("View", "view"), "src/app/view.tsx")).toBe(false);
  });

  it("does not permit a capitalised function that renders no JSX", () => {
    expect(permitted("export function Helper(x) {\n  return x;\n}", "src/app/view.tsx")).toBe(
      false,
    );
  });
});

describe("Allowlist hooks", () => {
  it("permits a use function that calls a hook, in ts and tsx files", () => {
    expect(permitted(hook, "src/app/hook.ts")).toBe(true);
    expect(permitted(hook, "src/app/hook.tsx")).toBe(true);
  });

  it("does not permit a use function that calls no hook", () => {
    expect(permitted("export const useThing = () => 1;", "src/app/hook.ts")).toBe(false);
  });

  it("does not permit a name that only starts with use", () => {
    expect(permitted(hook.replace("useThing", "user"), "src/app/hook.ts")).toBe(false);
  });

  it("recognises hooks by name but not components", () => {
    expect(allowlist.isHook("src/app/hook.ts", "useThing")).toBe(true);
    expect(allowlist.isHook("src/app/view.tsx", "View")).toBe(false);
  });

  it("holds no entry for shape combinators", () => {
    expect(permitted("export const exact = () => 1;", "src/core/shape/exact.ts")).toBe(false);
  });
});
