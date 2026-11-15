import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SourceTree } from "../../../scripts/source/source-tree.ts";

let root: string;

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function tree(files: Record<string, string>): SourceTree {
  root = mkdtempSync(join(tmpdir(), "jsarena-source-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return new SourceTree(root);
}

describe("SourceTree", () => {
  it("lists source files under the given paths, skipping vendored and guest folders", () => {
    const found = tree({
      "src/a.ts": "",
      "src/b/c.tsx": "",
      "src/readme.md": "",
      "src/node_modules/x/d.ts": "",
      "src/guest/e.js": "",
    }).sources(["src"]);
    expect([...found].sort()).toEqual(["src/a.ts", "src/b/c.tsx"]);
  });

  it("normalises a named file path", () => {
    expect(tree({ "src/a.ts": "" }).sources(["./src/a.ts"])).toEqual(["src/a.ts"]);
  });

  it("fails when a named path does not exist", () => {
    expect(() => tree({ "src/a.ts": "" }).sources(["missing"])).toThrow(/ENOENT/);
  });

  it("reads the text of a source file", () => {
    expect(tree({ "src/a.ts": "let a;" }).text("src/a.ts")).toBe("let a;");
  });

  it("counts the source files directly inside a folder", () => {
    const files = { "src/a.ts": "", "src/b.jsx": "", "src/c.md": "", "src/d/e.ts": "" };
    expect(tree(files).sourceCountIn("src")).toBe(2);
  });
});
