import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ProjectFiles } from "../../../scripts/standards/project-files.ts";

let root: string;

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

const project = (files: string[]): ProjectFiles => {
  root = mkdtempSync(join(tmpdir(), "jsarena-standards-"));
  files.forEach((path) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), "let a;");
  });
  return new ProjectFiles(root);
};
const pathsOf = (found: { path(): string }[]) => found.map((file) => file.path()).sort();

describe("ProjectFiles folders", () => {
  it("counts the source files on disk in the folder of each path", () => {
    const files = project(["src/a.ts", "src/b.tsx", "src/c.md", "src/d/e.ts"]);
    expect(files.folders(["src/a.ts"]).sizeLedBy("src/a.ts")).toBe(2);
  });

  it("leads each folder with its first scanned path", () => {
    const files = project(["src/a.ts", "src/b.ts"]);
    const folders = files.folders(["src/b.ts", "src/a.ts"]);
    expect([folders.sizeLedBy("src/a.ts"), folders.sizeLedBy("src/b.ts")]).toEqual([2, 0]);
  });

  it("does not count a sub-folder as a file", () => {
    const files = project(["src/a.ts", "src/dir.ts/b.ts"]);
    expect(files.folders(["src/a.ts"]).sizeLedBy("src/a.ts")).toBe(1);
  });
});

describe("ProjectFiles guest text", () => {
  it("skips guest program text, which is data for the sandbox and not host code", () => {
    const files = project(["src/a.ts", "src/opponents/guest/chaser.js"]);
    expect(pathsOf(files.sources(["src"]))).toEqual(["src/a.ts"]);
  });
});
describe("ProjectFiles", () => {
  it("reads ts and tsx files under a folder and skips other files and node_modules", () => {
    const files = project(["src/a.ts", "src/b/c.tsx", "src/readme.md", "src/node_modules/x/d.ts"]);
    expect(pathsOf(files.sources(["src"]))).toEqual(["src/a.ts", "src/b/c.tsx"]);
  });

  it("reads src and scripts when no path is given", () => {
    const files = project(["src/a.ts", "scripts/b.ts", "specs/c.ts"]);
    expect(pathsOf(files.sources([]))).toEqual(["scripts/b.ts", "src/a.ts"]);
  });

  it("reads one named file and normalises its path", () => {
    const files = project(["src/a.ts", "src/b.ts"]);
    expect(pathsOf(files.sources(["./src/a.ts"]))).toEqual(["src/a.ts"]);
  });

  it("gives each source file its text", () => {
    const files = project(["src/a.ts"]);
    expect(files.sources(["src"])[0]?.parse().moduleMembers()).toHaveLength(1);
  });

  it("fails when a named path does not exist", () => {
    const files = project(["src/a.ts"]);
    expect(() => files.sources(["missing"])).toThrow(/ENOENT/);
  });
});
describe("ProjectFiles extensions", () => {
  it("reads mts, cts, js and jsx files as well", () => {
    const files = project(["src/a.mts", "src/b.cts", "src/c.js", "src/d.jsx", "src/e.json"]);
    const expected = ["src/a.mts", "src/b.cts", "src/c.js", "src/d.jsx"];
    expect(pathsOf(files.sources(["src"]))).toEqual(expected);
  });

  it("counts mts, cts, js and jsx files in a folder size", () => {
    const files = project(["src/a.mts", "src/b.cts", "src/c.js", "src/d.jsx"]);
    expect(files.folders(["src/a.mts"]).sizeLedBy("src/a.mts")).toBe(4);
  });
});

describe("ProjectFiles sources", () => {
  it("never opens a vendored folder while walking a root", () => {
    const files = project(["a.ts", "node_modules/pkg/b.ts"]);
    chmodSync(join(root, "node_modules/pkg"), 0o000);
    const found = files.sources(["."]);
    chmodSync(join(root, "node_modules/pkg"), 0o755);
    expect(pathsOf(found)).toEqual(["a.ts"]);
  });
});
