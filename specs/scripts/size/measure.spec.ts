import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import { landingGzip, measureBuild } from "../../../scripts/size/measure.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

const INDEX = `<!doctype html><html><head>
<link rel="icon" href="data:image/svg+xml,x">
<script type="module" crossorigin src="/assets/index-CzvQWY30.js"></script>
<link rel="modulepreload" crossorigin href="/assets/page-header-Bbsw_rt8.js">
<link rel="stylesheet" crossorigin href="/assets/index-DbyFSIU3.css">
</head><body></body></html>`;

function build(files: Readonly<Record<string, string>>, index = INDEX): string {
  directory = mkdtempSync(join(tmpdir(), "jsarena-size-"));
  mkdirSync(join(directory, "assets"));
  writeFileSync(join(directory, "index.html"), index);
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(directory, "assets", name), content);
  }
  return directory;
}

const ASSETS = {
  "index-CzvQWY30.js": "a".repeat(2000),
  "page-header-Bbsw_rt8.js": "b".repeat(1000),
  "index-DbyFSIU3.css": "c".repeat(500),
  "lesson-page-ulTXRnKW.js": "d".repeat(700),
  "battle-page-6ynJZgI-.js": "e".repeat(300),
  "emscripten-module-uFzwHH0Y.wasm": "f".repeat(4000),
};

describe("measureBuild", () => {
  it("counts what the first page loads as the landing page: the script, its preload, and the styles", () => {
    const files = measureBuild(build(ASSETS));
    expect(files.filter(({ group }) => group === "landing").map(({ name }) => name)).toEqual([
      "index.css",
      "index.js",
      "page-header.js",
    ]);
  });

  it("counts every other script as a lazy chunk", () => {
    const files = measureBuild(build(ASSETS));
    expect(files.filter(({ group }) => group === "lazy").map(({ name }) => name)).toEqual([
      "battle-page.js",
      "lesson-page.js",
    ]);
  });

  it("counts the WebAssembly file as the runtime", () => {
    const files = measureBuild(build(ASSETS));
    expect(files.filter(({ group }) => group === "runtime").map(({ name }) => name)).toEqual([
      "emscripten-module.wasm",
    ]);
  });

  it("drops the content hash from names, so builds can be compared", () => {
    const names = measureBuild(build(ASSETS)).map(({ name }) => name);
    expect(names).toEqual([
      "battle-page.js",
      "emscripten-module.wasm",
      "index.css",
      "index.js",
      "lesson-page.js",
      "page-header.js",
    ]);
  });

  it("reports raw bytes and best-compression gzip bytes", () => {
    const file = measureBuild(build(ASSETS)).find(({ name }) => name === "index.js");
    expect(file).toMatchObject({
      raw: 2000,
      gzip: gzipSync("a".repeat(2000), { level: 9 }).length,
    });
  });

  it("lists files in name order within the build", () => {
    const names = measureBuild(build(ASSETS)).map(({ name }) => name);
    expect(names).toEqual([...names].sort((first, second) => first.localeCompare(second)));
  });

  it("ignores references that are not the build's own assets", () => {
    const index = `${INDEX}<script src="https://example.invalid/x.js"></script>`;
    expect(measureBuild(build(ASSETS, index)).length).toBe(6);
  });

  it("tells the reader to build first when there is no build", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-size-"));
    expect(() => measureBuild(directory)).toThrow("Run pnpm build first");
  });
});

describe("landingGzip", () => {
  it("adds up the gzip bytes of the landing page only", () => {
    const files = measureBuild(build(ASSETS));
    const expected = ["index-CzvQWY30.js", "page-header-Bbsw_rt8.js", "index-DbyFSIU3.css"]
      .map((name) => gzipSync(ASSETS[name as keyof typeof ASSETS], { level: 9 }).length)
      .reduce((sum, bytes) => sum + bytes, 0);
    expect(landingGzip(files)).toBe(expected);
  });
});
