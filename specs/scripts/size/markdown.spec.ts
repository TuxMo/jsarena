import { describe, expect, it } from "vitest";
import { checkBudget } from "../../../scripts/size/budget.ts";
import { sizeMarkdown } from "../../../scripts/size/markdown.ts";
import type { SizedFile } from "../../../scripts/size/measure.ts";

const KIB = 1024;

function file(name: string, group: SizedFile["group"], raw: number, gzip: number): SizedFile {
  return { name, group, raw, gzip };
}

const BUILD = [
  file("index.js", "landing", 200 * KIB, 60 * KIB),
  file("index.css", "landing", 8 * KIB, 2 * KIB),
  file("game.js", "lazy", 1800 * KIB, 500 * KIB),
  file("sandbox.wasm", "runtime", 500 * KIB, 230 * KIB),
];

const WITHIN = checkBudget(62 * KIB, 110 * KIB);

describe("sizeMarkdown", () => {
  it("opens with a heading and a sentence saying how much of the budget the landing page uses", () => {
    const text = sizeMarkdown(BUILD, undefined, WITHIN);
    expect(text).toContain("## Bundle size");
    expect(text).toContain(
      "The landing page is 62.0 KiB gzipped, 56% of its 110.0 KiB budget. Within budget.",
    );
  });

  it("says how far over budget the landing page is", () => {
    const text = sizeMarkdown(BUILD, undefined, checkBudget(115 * KIB, 110 * KIB));
    expect(text).toContain(
      "The landing page is 115.0 KiB gzipped, 105% of its 110.0 KiB budget. Over budget by 5.0 KiB.",
    );
  });

  it("lists every file with its group, raw size, and gzip size", () => {
    const text = sizeMarkdown(BUILD, undefined, WITHIN);
    expect(text).toContain("| `index.js` | Landing page | 200.0 KiB | 60.0 KiB | — |");
    expect(text).toContain("| `game.js` | Loaded on demand | 1800.0 KiB | 500.0 KiB | — |");
    expect(text).toContain("| `sandbox.wasm` | Sandbox runtime | 500.0 KiB | 230.0 KiB | — |");
  });

  it("shows how each file changed compared with the base build", () => {
    const base = [
      file("index.js", "landing", 190 * KIB, 58 * KIB),
      file("index.css", "landing", 8 * KIB, 2 * KIB),
      file("game.js", "lazy", 1900 * KIB, 520 * KIB),
      file("old.js", "lazy", 10 * KIB, 4 * KIB),
    ];
    const text = sizeMarkdown(BUILD, base, WITHIN);
    expect(text).toContain("| `index.js` | Landing page | 200.0 KiB | 60.0 KiB | +2.0 KiB |");
    expect(text).toContain("| `index.css` | Landing page | 8.0 KiB | 2.0 KiB | no change |");
    expect(text).toContain("| `game.js` | Loaded on demand | 1800.0 KiB | 500.0 KiB | -20.0 KiB |");
    expect(text).toContain("| `sandbox.wasm` | Sandbox runtime | 500.0 KiB | 230.0 KiB | new |");
    expect(text).toContain("| `old.js` | Loaded on demand | — | — | removed |");
  });

  it("states the change in the landing page as a whole", () => {
    const base = [file("index.js", "landing", 190 * KIB, 58 * KIB)];
    const text = sizeMarkdown(BUILD, base, WITHIN);
    expect(text).toContain("Landing page change: +4.0 KiB gzipped compared with the base.");
  });

  it("says so when the landing page did not change", () => {
    const base = BUILD.filter(({ group }) => group === "landing");
    expect(sizeMarkdown(BUILD, base, WITHIN)).toContain(
      "Landing page change: no change compared with the base.",
    );
  });

  it("states a smaller landing page with a minus sign", () => {
    const base = [file("index.js", "landing", 300 * KIB, 70 * KIB)];
    expect(sizeMarkdown(BUILD, base, WITHIN)).toContain(
      "Landing page change: -8.0 KiB gzipped compared with the base.",
    );
  });

  it("shows no change line when there is no base build to compare with", () => {
    expect(sizeMarkdown(BUILD, undefined, WITHIN)).not.toContain("compared with the base");
  });
});
