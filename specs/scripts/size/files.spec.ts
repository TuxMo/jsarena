import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeSizeReport } from "../../../scripts/size/files.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

const INDEX = '<script type="module" src="/assets/index-AAAAAAAA.js"></script>';

function makeBuild(root: string, folder: string, size: number): void {
  mkdirSync(join(root, folder, "assets"), { recursive: true });
  writeFileSync(join(root, folder, "index.html"), INDEX);
  writeFileSync(join(root, folder, "assets", "index-AAAAAAAA.js"), randomText(size));
}

function randomText(length: number): string {
  let state = 12345;
  return Array.from({ length }, () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return String.fromCharCode(97 + (state % 26));
  }).join("");
}

function project(limit: number, size: number): string {
  directory = mkdtempSync(join(tmpdir(), "jsarena-size-"));
  writeFileSync(join(directory, "size-budget.json"), JSON.stringify({ landingGzipBytes: limit }));
  makeBuild(directory, "dist", size);
  return directory;
}

describe("writeSizeReport", () => {
  it("writes the Markdown report and says the build is within budget", () => {
    const within = writeSizeReport(project(10000, 2000), "dist", undefined);
    expect([within, readFileSync(join(directory, "size-report.md"), "utf8")]).toEqual([
      true,
      expect.stringContaining("Within budget."),
    ]);
  });

  it("says the build is over budget when the landing page is too big", () => {
    const within = writeSizeReport(project(100, 2000), "dist", undefined);
    expect([within, readFileSync(join(directory, "size-report.md"), "utf8")]).toEqual([
      false,
      expect.stringContaining("Over budget by"),
    ]);
  });

  it("compares with a base build when one is given", () => {
    const root = project(10000, 2000);
    makeBuild(root, "base", 1000);
    writeSizeReport(root, "dist", "base");
    expect(readFileSync(join(root, "size-report.md"), "utf8")).toContain("compared with the base");
  });
});
