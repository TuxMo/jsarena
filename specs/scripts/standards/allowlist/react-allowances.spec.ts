import { describe, expect, it } from "vitest";
import { ReactAllowances } from "../../../../scripts/standards/allowlist/react-allowances.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const allowances = new ReactAllowances({
  components: { path: "\\.tsx$", name: "^[A-Z]" },
  hooks: { path: "\\.tsx?$", name: "^use" },
});
const permitted = (text: string, path: string) => {
  const members = new SourceFile("a.tsx", text).parse().moduleMembers();
  return members
    .flatMap((member) => member.functions())
    .map((declared) => allowances.permits(path, declared));
};
describe("ReactAllowances", () => {
  it("permits a component that renders and a hook that calls a hook", () => {
    expect(permitted("export const View = () => <div />;", "a.tsx")).toEqual([true]);
    expect(permitted("export const useA = () => useState(1);", "a.ts")).toEqual([true]);
  });
  it("permits neither a component nor a hook that does not prove its name", () => {
    expect(permitted("export const View = () => 1;", "a.tsx")).toEqual([false]);
    expect(permitted("export const useA = () => 1;", "a.ts")).toEqual([false]);
  });
  it("names hooks by pattern only", () => {
    expect(allowances.isHook("a.ts", "useA")).toBe(true);
    expect(allowances.isHook("a.tsx", "View")).toBe(false);
  });
});
