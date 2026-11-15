import { describe, expect, it } from "vitest";
import { Allowance } from "../../../../scripts/standards/allowlist/allowance.ts";
import { AllowedName } from "../../../../scripts/standards/allowlist/allowed-name.ts";
import { HookProof } from "../../../../scripts/standards/allowlist/proof/hook-proof.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const allowance = new Allowance(new AllowedName({ path: "^src/", name: "^use" }), new HookProof());
const permitted = (path: string, text: string) => {
  const members = new SourceFile(path, text).parse().moduleMembers();
  const declared = members.flatMap((member) => member.functions());
  return declared.map((declaration) => allowance.permits(path, declaration));
};
describe("Allowance names", () => {
  it("a name that matches its path and name patterns", () => {
    expect([allowance.named("src/a.ts", "useA"), allowance.named("lib/a.ts", "useA")]).toEqual([
      true,
      false,
    ]);
  });
});
describe("Allowance permits", () => {
  it("a declaration whose name matches and whose proof holds", () => {
    expect(permitted("src/a.ts", "export function useA() {\n  useState(1);\n}")).toEqual([true]);
  });
  it("not a declaration whose proof fails or whose name does not match", () => {
    expect(permitted("src/a.ts", "export function useA() {\n  return 1;\n}")).toEqual([false]);
    expect(permitted("src/a.ts", "export function load() {\n  useState(1);\n}")).toEqual([false]);
  });
});
