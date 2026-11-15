import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import { BuildFolder } from "../../../../scripts/size/build/folder.ts";
import { Group } from "../../../../scripts/size/build/group.ts";
import type { SizedFile } from "../../../../scripts/size/build/sized-file.ts";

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
function measure(index = INDEX): SizedFile[] {
  return new BuildFolder(build(ASSETS, index)).build().files();
}
function namesIn(group: Group): string[] {
  return measure()
    .filter((file) => file.isIn(group))
    .map((file) => file.name());
}
describe("BuildFolder", () => {
  it("counts what the first page loads as the landing page: the script, its preload, and the styles", () => {
    expect(namesIn(Group.LANDING)).toEqual(["index.css", "index.js", "page-header.js"]);
  });
  it("counts every other script as a lazy chunk", () => {
    expect(namesIn(Group.LAZY)).toEqual(["battle-page.js", "lesson-page.js"]);
  });
  it("counts the WebAssembly file as the runtime", () => {
    expect(namesIn(Group.RUNTIME)).toEqual(["emscripten-module.wasm"]);
  });
  it("drops the content hash from names, so builds can be compared", () => {
    const names = measure().map((file) => file.name());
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
    const file = measure().find((candidate) => candidate.name() === "index.js");
    expect([file?.rawBytes(), file?.gzipBytes()]).toEqual([
      2000,
      gzipSync("a".repeat(2000), { level: 9 }).length,
    ]);
  });
  it("lists files in name order within the build", () => {
    const names = measure().map((file) => file.name());
    expect(names).toEqual([...names].sort((first, second) => first.localeCompare(second)));
  });
  it("ignores references that are not the build's own assets", () => {
    const index = `${INDEX}<script src="https://example.invalid/x.js"></script>`;
    expect(measure(index).length).toBe(6);
  });
  it("tells the reader to build first when there is no build", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-size-"));
    expect(() => new BuildFolder(directory).build()).toThrow("Run pnpm build first");
  });
});
describe("Build.landingGzip", () => {
  it("adds up the gzip bytes of the landing page only", () => {
    const folder = new BuildFolder(build(ASSETS));
    const expected = ["index-CzvQWY30.js", "page-header-Bbsw_rt8.js", "index-DbyFSIU3.css"]
      .map((name) => gzipSync(ASSETS[name as keyof typeof ASSETS], { level: 9 }).length)
      .reduce((sum, bytes) => sum + bytes, 0);
    expect(folder.build().landingGzip()).toBe(expected);
  });
});
