import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { gitFacts, releaseReport } from "../../../scripts/release/report.ts";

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

describe("gitFacts", () => {
  it("lists tracked files and reads text files", () => {
    const facts = gitFacts(
      makeRepository({
        "package.json": PACKAGE,
        "README.md": "hello",
        ".kiro/specs/a/tasks.md": "- [ ] x",
      }),
    );
    expect([
      [...facts.trackedFiles].sort(),
      facts.contents.get("README.md"),
      facts.scripts.lint,
    ]).toEqual([[".kiro/specs/a/tasks.md", "README.md", "package.json"], "hello", "biome"]);
  });

  it("finds .kiro files hidden by ignore rules", () => {
    const facts = gitFacts(
      makeRepository(
        { "package.json": PACKAGE, ".kiro/steering/secret.md": "x" },
        ".kiro/steering/\n",
      ),
    );
    expect(facts.ignoredKiroFiles).toEqual([".kiro/steering/secret.md"]);
  });

  it("treats a tracked file deleted from the working tree as missing", () => {
    makeRepository({ "package.json": PACKAGE, "README.md": "hello" });
    rmSync(join(repository, "README.md"));
    const facts = gitFacts(repository);
    expect([facts.trackedFiles.includes("README.md"), facts.contents.has("README.md")]).toEqual([
      false,
      false,
    ]);
  });

  it("does not read binary files", () => {
    const facts = gitFacts(
      makeRepository({ "package.json": PACKAGE, "dist/module.wasm": "\u0000asm" }),
    );
    expect(facts.contents.has("dist/module.wasm")).toBe(false);
  });
});

describe("releaseReport", () => {
  it("prints every check and every command with PASS or FAIL", () => {
    const runScript = vi.fn().mockReturnValueOnce(true).mockReturnValue(false);
    const report = releaseReport(gitFacts(makeRepository({ "package.json": PACKAGE })), runScript);
    expect(report.lines).toContain("PASS  command:typecheck  pnpm run succeeded");
    expect(report.lines).toContain("FAIL  command:lint  pnpm run lint failed");
  });

  it("runs only the commands that leave files untouched", () => {
    const runScript = vi.fn().mockReturnValue(true);
    releaseReport(gitFacts(makeRepository({ "package.json": PACKAGE })), runScript);
    expect(runScript.mock.calls.map(([script]) => script)).toEqual(["typecheck", "lint"]);
  });
  it("reminds the reader to run the commands that write files", () => {
    const report = releaseReport(gitFacts(makeRepository({ "package.json": PACKAGE })), () => true);
    expect(report.lines).toContain(
      "Run separately before releasing: pnpm quality, pnpm build, pnpm e2e.",
    );
  });

  it("fails overall when anything fails, and always names the manual review", () => {
    const report = releaseReport(gitFacts(makeRepository({ "package.json": PACKAGE })), () => true);
    expect([report.passed, report.lines.at(-1)]).toEqual([
      false,
      "Manual review still required: originality, licensing, real Kiro use, eligibility, public access, documentation quality, and video accuracy.",
    ]);
  });
});

describe("runPnpmScript", () => {
  it("reports a script that does not exist as failed", async () => {
    repository = mkdtempSync(join(tmpdir(), "jsarena-release-"));
    const { runPnpmScript } = await import("../../../scripts/release/report.ts");
    expect(runPnpmScript("no-such-script-in-jsarena", repository)).toBe(false);
  });
  it("runs a script in the given directory", async () => {
    repository = makeRepository({
      "package.json": JSON.stringify({
        scripts: { here: "node -e \"require('fs').writeFileSync('ran','yes')\"" },
      }),
    });
    const { runPnpmScript } = await import("../../../scripts/release/report.ts");
    expect([
      runPnpmScript("here", repository),
      readFileSync(join(repository, "ran"), "utf8"),
    ]).toEqual([true, "yes"]);
  });
});
