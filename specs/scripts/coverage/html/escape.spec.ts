import { describe, expect, it } from "vitest";
import { HtmlEscape } from "../../../../scripts/coverage/html/escape.ts";

describe("HtmlEscape", () => {
  it("turns every markup character into an entity", () => {
    expect(new HtmlEscape(`<a href="x">&'</a>`).text()).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;",
    );
  });
});
