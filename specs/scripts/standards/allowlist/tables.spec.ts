import { describe, expect, it } from "vitest";
import { Tables } from "../../../../scripts/standards/allowlist/tables.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const tables = new Tables({ path: "^src/server/db/schema/" });
const permitted = (text: string, path: string) => {
  const [member] = new SourceFile(path, text).parse().moduleMembers();
  const [declared] = member?.constants() ?? [];
  return declared !== undefined && tables.permits(path, declared);
};
const table = 'export const a = sqliteTable("a", {});';
describe("Tables", () => {
  it("permits a sqliteTable declaration at a matching path", () => {
    expect(permitted(table, "src/server/db/schema/a.ts")).toBe(true);
  });
  it("does not permit it at another path", () => {
    expect(permitted(table, "src/server/db/a.ts")).toBe(false);
  });
  it("does not permit another value at a matching path", () => {
    expect(permitted("export const a = 1;", "src/server/db/schema/a.ts")).toBe(false);
  });
});
