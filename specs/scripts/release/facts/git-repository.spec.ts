import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { GitRepository } from "../../../../scripts/release/facts/git-repository.ts";

let repository: string;
afterEach(() => {
  rmSync(repository, { recursive: true, force: true });
});
function write(path: string, text: string): void {
  mkdirSync(dirname(join(repository, path)), { recursive: true });
  writeFileSync(join(repository, path), text);
}
function makeRepository(files: Readonly<Record<string, string>>, ignore = ""): string {
  repository = mkdtempSync(join(tmpdir(), "jsarena-release-"));
  execFileSync("git", ["init", "-q"], { cwd: repository });
  for (const [path, text] of Object.entries(files)) {
    write(path, text);
  }
  if (ignore.length > 0) {
    write(".gitignore", ignore);
  }
  execFileSync("git", ["add", "-A"], { cwd: repository });
  return repository;
}
const PACKAGE = JSON.stringify({ scripts: { typecheck: "tsc", lint: "biome" } });
describe("GitRepository", () => {
  it("lists tracked files and reads text files", () => {
    const git = new GitRepository(
      makeRepository({
        "package.json": PACKAGE,
        "README.md": "hello",
        ".kiro/specs/a/tasks.md": "- [ ] x",
      }),
    );
    expect([
      [...git.tracked().matching(/./)].sort(),
      git.texts().textOf("README.md"),
      git.texts().scriptNamed("lint"),
    ]).toEqual([[".kiro/specs/a/tasks.md", "README.md", "package.json"], "hello", "biome"]);
  });
  it("finds .kiro files hidden by ignore rules", () => {
    const git = new GitRepository(
      makeRepository(
        { "package.json": PACKAGE, ".kiro/steering/secret.md": "x" },
        ".kiro/steering/\n",
      ),
    );
    expect(git.tracked().ignoredKiro()).toEqual([".kiro/steering/secret.md"]);
  });
  it("treats a tracked file deleted from the working tree as missing", () => {
    makeRepository({ "package.json": PACKAGE, "README.md": "hello" });
    rmSync(join(repository, "README.md"));
    const git = new GitRepository(repository);
    expect([
      git.tracked().has("README.md"),
      git.texts().pathsMatching(/hello/).includes("README.md"),
    ]).toEqual([false, false]);
  });
  it("does not read binary files", () => {
    const git = new GitRepository(
      makeRepository({ "package.json": PACKAGE, "dist/module.wasm": "\u0000asm" }),
    );
    expect(git.texts().pathsMatching(/asm/).includes("dist/module.wasm")).toBe(false);
  });
});
