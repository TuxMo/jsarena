import { describe, expect, it } from "vitest";
import { Placements } from "../../../../scripts/standards/allowlist/placements.ts";
import { SourceFile } from "../../../../scripts/standards/syntax/source-file.ts";

const placements = new Placements({
  components: { path: "a", name: "b" },
  hooks: { path: "c", name: "d" },
  entryPoints: { path: "^src/main\\.ts$" },
  tables: { path: "^src/schema/" },
});
const declared = () => {
  const [member] = new SourceFile("a.ts", 'export const a = sqliteTable("a", {});')
    .parse()
    .moduleMembers();
  return member?.constants()[0];
};
describe("Placements", () => {
  it("permits an entry point path", () => {
    expect(placements.permitsEntry("src/main.ts")).toBe(true);
  });
  it("permits a table declaration under the table path", () => {
    const table = declared();
    expect(table !== undefined && placements.permitsTable("src/schema/a.ts", table)).toBe(true);
  });
  it("does not permit a table declaration elsewhere", () => {
    const table = declared();
    expect(table !== undefined && placements.permitsTable("src/other/a.ts", table)).toBe(false);
  });
});
