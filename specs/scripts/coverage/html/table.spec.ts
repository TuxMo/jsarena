import { describe, expect, it } from "vitest";
import { HtmlTable } from "../../../../scripts/coverage/html/table.ts";

describe("HtmlTable", () => {
  it("wraps a caption, a head, and rows", () => {
    expect(
      new HtmlTable("Cap", {
        head: "<tr><th>H</th></tr>",
        rows: ["<tr>1</tr>", "<tr>2</tr>"],
      }).text(),
    ).toBe(
      "<table>\n<caption>Cap</caption>\n<thead><tr><th>H</th></tr></thead>\n<tbody>\n<tr>1</tr>\n<tr>2</tr>\n</tbody>\n</table>",
    );
  });
});
