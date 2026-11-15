import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PnpmScripts } from "../../../scripts/release/pnpm-scripts.ts";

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
  return repository;
}
describe("PnpmScripts", () => {
  it("reports a script that does not exist as failed", () => {
    repository = mkdtempSync(join(tmpdir(), "jsarena-release-"));
    expect(new PnpmScripts(repository).run("no-such-script-in-jsarena")).toBe(false);
  });
  it("runs a script in the given directory", () => {
    repository = makeRepository({
      "package.json": JSON.stringify({
        scripts: { here: "node -e \"require('fs').writeFileSync('ran','yes')\"" },
      }),
    });
    expect([
      new PnpmScripts(repository).run("here"),
      readFileSync(join(repository, "ran"), "utf8"),
    ]).toEqual([true, "yes"]);
  });
});
