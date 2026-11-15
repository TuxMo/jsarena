import { describe, expect, it } from "vitest";
import { HtmlReport } from "../../../../scripts/coverage/html/report.ts";
import { CoverageSummary } from "../../../../scripts/coverage/model/coverage-summary.ts";

const ROOT = "/work/jsarena";
function entry(covered: number, total: number) {
  const same = { total, covered, skipped: 0, pct: 0 };
  return { lines: same, statements: same, functions: same, branches: same };
}
function coverage(files: Readonly<Record<string, readonly [number, number]>>) {
  const entries = Object.entries(files).map(([path, [covered, total]]) => [
    `${ROOT}/${path}`,
    entry(covered, total),
  ]);
  const done = Object.values(files).reduce((sum, [covered]) => sum + covered, 0);
  const all = Object.values(files).reduce((sum, [, total]) => sum + total, 0);
  const summary = Object.fromEntries([["total", entry(done, all)], ...entries]);
  return new CoverageSummary(summary, ROOT).coverage();
}
function html(files: Readonly<Record<string, readonly [number, number]>>, label: string): string {
  return new HtmlReport(coverage(files), label).text();
}
describe("HtmlReport", () => {
  it("is a complete English page with a title that names the commit", () => {
    const page = html({ "src/a.ts": [1, 1] }, "abc1234");
    expect(page.startsWith("<!doctype html>")).toBe(true);
    expect(page).toContain('<html lang="en">');
    expect(page).toContain("<title>JS Arena coverage · abc1234</title>");
  });
  it("stands alone: no scripts, no outside files", () => {
    const page = html({ "src/a.ts": [1, 1] }, "abc1234");
    expect(page).not.toMatch(/<script|<link|<img|https?:\/\//);
  });
  it("shows each metric of the whole project in words and in a meter", () => {
    const page = html({ "src/a.ts": [3, 4] }, "abc1234");
    expect(page).toContain('<th scope="row">Statements</th><td>3 of 4</td><td>75%</td>');
    expect(page).toContain('<meter min="0" max="100" value="75"');
  });
  it("lists every file with its four percentages", () => {
    const page = html({ "src/a.ts": [1, 1], "src/b.ts": [1, 2] }, "abc1234");
    expect(page).toContain(
      '<th scope="row"><code>src/b.ts</code></th><td>50%</td><td>50%</td><td>50%</td><td>50%</td>',
    );
    expect(page).toContain("<code>src/a.ts</code>");
  });
  it("escapes file names so a path can never become markup", () => {
    const page = html({ 'src/<b>&"x".ts': [1, 1] }, "abc1234");
    expect(page).toContain("src/&lt;b&gt;&amp;&quot;x&quot;.ts");
    expect(page).not.toContain("<b>");
  });
  it("escapes the label too", () => {
    const page = html({ "src/a.ts": [1, 1] }, "<x>");
    expect(page).toContain("<title>JS Arena coverage · &lt;x&gt;</title>");
  });
  it("states plainly whether everything is fully covered", () => {
    const full = html({ "src/a.ts": [1, 1] }, "abc1234");
    const short = html({ "src/a.ts": [1, 2] }, "abc1234");
    expect(full).toContain("Every file is fully covered.");
    expect(short).toContain("1 of 1 files fall short of 100%.");
  });
});
