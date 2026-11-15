import { describe, expect, it } from "vitest";
import { Budget } from "../../../../scripts/size/budget.ts";
import { AssetId } from "../../../../scripts/size/build/asset-id.ts";
import { AssetSize } from "../../../../scripts/size/build/asset-size.ts";
import { Group } from "../../../../scripts/size/build/group.ts";
import { SizedFile } from "../../../../scripts/size/build/sized-file.ts";
import { Build } from "../../../../scripts/size/build.ts";
import { SizeReport } from "../../../../scripts/size/markdown/report.ts";

const KIB = 1024;
function file(name: string, group: Group, raw: number, gzip: number): SizedFile {
  return new SizedFile(new AssetId(name, group), new AssetSize(raw, gzip));
}
const BUILD = new Build([
  file("index.js", Group.LANDING, 200 * KIB, 60 * KIB),
  file("index.css", Group.LANDING, 8 * KIB, 2 * KIB),
  file("game.js", Group.LAZY, 1800 * KIB, 500 * KIB),
  file("sandbox.wasm", Group.RUNTIME, 500 * KIB, 230 * KIB),
]);
const WITHIN = new Budget(110 * KIB).check(62 * KIB);
function sizeMarkdown(base: Build | undefined, check = WITHIN): string {
  return new SizeReport(BUILD, check).text(base);
}
describe("SizeReport", () => {
  it("opens with a heading and a sentence saying how much of the budget the landing page uses", () => {
    const text = sizeMarkdown(undefined);
    expect(text).toContain("## Bundle size");
    expect(text).toContain(
      "The landing page is 62.0 KiB gzipped, 56% of its 110.0 KiB budget. Within budget.",
    );
  });
  it("says how far over budget the landing page is", () => {
    const text = sizeMarkdown(undefined, new Budget(110 * KIB).check(115 * KIB));
    expect(text).toContain(
      "The landing page is 115.0 KiB gzipped, 105% of its 110.0 KiB budget. Over budget by 5.0 KiB.",
    );
  });
  it("lists every file with its group, raw size, and gzip size", () => {
    const text = sizeMarkdown(undefined);
    expect(text).toContain("| `index.js` | Landing page | 200.0 KiB | 60.0 KiB | — |");
    expect(text).toContain("| `game.js` | Loaded on demand | 1800.0 KiB | 500.0 KiB | — |");
    expect(text).toContain("| `sandbox.wasm` | Sandbox runtime | 500.0 KiB | 230.0 KiB | — |");
  });
  it("shows how each file changed compared with the base build", () => {
    const base = new Build([
      file("index.js", Group.LANDING, 190 * KIB, 58 * KIB),
      file("index.css", Group.LANDING, 8 * KIB, 2 * KIB),
      file("game.js", Group.LAZY, 1900 * KIB, 520 * KIB),
      file("old.js", Group.LAZY, 10 * KIB, 4 * KIB),
    ]);
    const text = sizeMarkdown(base);
    expect(text).toContain("| `index.js` | Landing page | 200.0 KiB | 60.0 KiB | +2.0 KiB |");
    expect(text).toContain("| `index.css` | Landing page | 8.0 KiB | 2.0 KiB | no change |");
    expect(text).toContain("| `game.js` | Loaded on demand | 1800.0 KiB | 500.0 KiB | -20.0 KiB |");
    expect(text).toContain("| `sandbox.wasm` | Sandbox runtime | 500.0 KiB | 230.0 KiB | new |");
    expect(text).toContain("| `old.js` | Loaded on demand | — | — | removed |");
  });
  it("states the change in the landing page as a whole", () => {
    const base = new Build([file("index.js", Group.LANDING, 190 * KIB, 58 * KIB)]);
    expect(sizeMarkdown(base)).toContain(
      "Landing page change: +4.0 KiB gzipped compared with the base.",
    );
  });
  it("says so when the landing page did not change", () => {
    const base = new Build([
      file("index.js", Group.LANDING, 200 * KIB, 60 * KIB),
      file("index.css", Group.LANDING, 8 * KIB, 2 * KIB),
    ]);
    expect(sizeMarkdown(base)).toContain("Landing page change: no change compared with the base.");
  });
  it("states a smaller landing page with a minus sign", () => {
    const base = new Build([file("index.js", Group.LANDING, 300 * KIB, 70 * KIB)]);
    expect(sizeMarkdown(base)).toContain(
      "Landing page change: -8.0 KiB gzipped compared with the base.",
    );
  });
  it("shows no change line when there is no base build to compare with", () => {
    expect(sizeMarkdown(undefined)).not.toContain("compared with the base");
  });
});
