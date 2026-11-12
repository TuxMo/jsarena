import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type CheckResult, type RepositoryFacts, releaseChecks } from "./checks.ts";

const TEXT_FILE = /\.(md|ts|tsx|js|json|jsonc|css|html|yaml|yml|txt)$|(^|\/)\.env/;
const COMMANDS = ["typecheck", "lint"];
const WRITING_COMMANDS = "Run separately before releasing: pnpm quality, pnpm build, pnpm e2e.";
const MANUAL_REVIEW =
  "Manual review still required: originality, licensing, real Kiro use, eligibility, public access, documentation quality, and video accuracy.";

export type ReleaseReport = { readonly lines: readonly string[]; readonly passed: boolean };

const KIRO_IGNORED = ["ls-files", "--others", "--ignored", "--exclude-standard", "--", ".kiro"];

type ReadFile = (file: string) => string;

export function gitFacts(directory: string): RepositoryFacts {
  const deleted = new Set(gitLines(directory, ["ls-files", "--deleted"]));
  const trackedFiles = gitLines(directory, ["ls-files", "--cached"]).filter(
    (file) => !deleted.has(file),
  );
  const ignoredKiroFiles = gitLines(directory, KIRO_IGNORED);
  const read: ReadFile = (file) => readFileSync(join(directory, file), "utf8");
  const contents = textContents(trackedFiles, read);
  return { trackedFiles, ignoredKiroFiles, contents, scripts: packageScripts(read) };
}

function gitLines(directory: string, args: readonly string[]): string[] {
  const output = execFileSync("git", args, { cwd: directory, encoding: "utf8" });
  return output.split("\n").filter((line) => line.length > 0);
}

function textContents(files: readonly string[], read: ReadFile): Map<string, string> {
  const textFiles = files.filter((file) => TEXT_FILE.test(file));
  return new Map(textFiles.map((file) => [file, read(file)]));
}

function packageScripts(read: ReadFile): Record<string, string> {
  return (JSON.parse(read("package.json")) as { scripts: Record<string, string> }).scripts;
}

export function releaseReport(
  facts: RepositoryFacts,
  runScript: (script: string) => boolean,
): ReleaseReport {
  const results: CheckResult[] = [
    ...releaseChecks(facts),
    ...COMMANDS.map((script) => commandResult(script, runScript(script))),
  ];
  const lines = results.map(
    (result) => `${result.passed ? "PASS" : "FAIL"}  ${result.name}  ${result.detail}`,
  );
  const reminders = ["", WRITING_COMMANDS, MANUAL_REVIEW];
  return { lines: [...lines, ...reminders], passed: results.every((result) => result.passed) };
}

export function runPnpmScript(script: string, directory: string): boolean {
  try {
    execFileSync("pnpm", ["run", script], {
      cwd: directory,
      stdio: ["ignore", "ignore", "inherit"],
    });
    return true;
  } catch {
    return false;
  }
}

function commandResult(script: string, succeeded: boolean): CheckResult {
  return {
    name: `command:${script}`,
    passed: succeeded,
    detail: succeeded ? "pnpm run succeeded" : `pnpm run ${script} failed`,
  };
}
