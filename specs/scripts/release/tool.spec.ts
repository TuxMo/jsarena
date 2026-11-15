import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GitRepository } from "../../../scripts/release/facts/git-repository.ts";
import { ReleaseTool } from "../../../scripts/release/tool.ts";

let repository: string;
afterEach(() => {
  rmSync(repository, { recursive: true, force: true });
});
function makeRepository(files: Readonly<Record<string, string>>): string {
  repository = mkdtempSync(join(tmpdir(), "jsarena-release-"));
  execFileSync("git", ["init", "-q"], { cwd: repository });
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(repository, path)), { recursive: true });
    writeFileSync(join(repository, path), text);
  }
  execFileSync("git", ["add", "-A"], { cwd: repository });
  return repository;
}
const PACKAGE = JSON.stringify({ scripts: { typecheck: "tsc", lint: "biome" } });
function tool(run: (script: string) => boolean) {
  const git = new GitRepository(makeRepository({ "package.json": PACKAGE }));
  return new ReleaseTool(git, { run });
}
describe("ReleaseTool", () => {
  it("prints every check and every command with PASS or FAIL", () => {
    const run = vi.fn().mockReturnValueOnce(true).mockReturnValue(false);
    const lines = tool(run).report().lines();
    expect(lines).toContain("PASS  command:typecheck  pnpm run succeeded");
    expect(lines).toContain("FAIL  command:lint  pnpm run lint failed");
  });
  it("runs only the commands that leave files untouched", () => {
    const run = vi.fn().mockReturnValue(true);
    tool(run).report();
    expect(run.mock.calls.map(([script]) => script)).toEqual(["typecheck", "lint"]);
  });
  it("reminds the reader to run the commands that write files", () => {
    expect(
      tool(() => true)
        .report()
        .lines(),
    ).toContain("Run separately before releasing: pnpm quality, pnpm build, pnpm e2e.");
  });
  it("fails overall when anything fails, and always names the manual review", () => {
    const report = tool(() => true).report();
    expect([report.passed(), report.lines().at(-1)]).toEqual([
      false,
      "Manual review still required: originality, licensing, real Kiro use, eligibility, public access, documentation quality, and video accuracy.",
    ]);
  });
});
