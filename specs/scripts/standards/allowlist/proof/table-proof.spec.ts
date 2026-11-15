import { describe, expect, it } from "vitest";
import { TableProof } from "../../../../../scripts/standards/allowlist/proof/table-proof.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const holds = (text: string) => {
  const [member] = new SourceFile("a.ts", text).parse().moduleMembers();
  const [declared] = member?.constants() ?? [];
  return declared !== undefined && new TableProof().holds(declared.node);
};
describe("TableProof", () => {
  it("holds for a call of sqliteTable", () => {
    expect(holds('export const a = sqliteTable("a", {});')).toBe(true);
  });
  it("does not hold for another call", () => {
    expect(holds('export const a = other("a", {});')).toBe(false);
  });
  it("does not hold for a value that is not a call", () => {
    expect(holds("export const a = 1;")).toBe(false);
  });
});
