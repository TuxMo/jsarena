import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

interface HookDefinition {
  readonly trigger: string;
  readonly action: { readonly type: string; readonly command?: string; readonly prompt?: string };
}

const hookFile = fileURLToPath(
  new URL("../../../.kiro/hooks/standards-review-after-task.json", import.meta.url),
);
const text = readFileSync(hookFile, "utf8");
const hooks: HookDefinition[] = JSON.parse(text).hooks;
const named = (type: string) => hooks.find((hook) => hook.action.type === type);

describe("the post-task standards review hook file", () => {
  it("runs after each spec task", () => {
    expect(hooks.map((hook) => hook.trigger)).toEqual(["PostTaskExec", "PostTaskExec"]);
  });

  it("runs pnpm standards on the changed files", () => {
    expect(named("command")?.action.command).toMatch(/pnpm standards/);
  });

  it("tells the orchestrator to withhold completion and to get a review by another agent", () => {
    expect(named("agent")?.action.prompt).toMatch(/not mark .* complete/);
    expect(named("agent")?.action.prompt).toMatch(/another agent/);
    expect(named("agent")?.action.prompt).toMatch(/docs\/standards\/core\.md/);
  });

  it("holds no credential", () => {
    expect(text).not.toMatch(/token|secret|password|api[_-]?key/i);
  });
});

let repo: string;

const git = (...args: string[]) =>
  execFileSync("git", ["-c", "commit.gpgsign=false", ...args], { cwd: repo, stdio: "ignore" });

const stubPnpm = () => {
  mkdirSync(join(repo, "bin"));
  writeFileSync(join(repo, "bin", "pnpm"), '#!/bin/sh\nfor a in "$@"; do echo "[$a]"; done\n');
  chmodSync(join(repo, "bin", "pnpm"), 0o755);
};

const newRepository = () => {
  repo = mkdtempSync(join(tmpdir(), "jsarena-standards-hook-"));
  git("init", "-q");
  git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "base");
  stubPnpm();
};

const touch = (path: string) => {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), "");
};

const hookOutput = () =>
  execFileSync("sh", ["-c", named("command")?.action.command ?? ""], {
    cwd: repo,
    encoding: "utf8",
    env: { ...process.env, PATH: `${join(repo, "bin")}:${process.env.PATH}` },
  });

describe("the post-task standards command", () => {
  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it("passes a changed file whose name holds a space as one argument", () => {
    newRepository();
    touch("src/a b.ts");
    expect(hookOutput()).toBe("[standards]\n[src/a b.ts]\n");
  });

  it("passes each changed source file and ignores other files", () => {
    newRepository();
    ["src/x.tsx", "scripts/y.ts", "docs/z.md"].forEach(touch);
    expect(hookOutput().split("\n").sort()).toEqual([
      "",
      "[scripts/y.ts]",
      "[src/x.tsx]",
      "[standards]",
    ]);
  });

  it("passes changed module, commonjs, javascript, and scripts tsx files", () => {
    newRepository();
    ["src/a.mts", "src/b.cts", "scripts/c.js", "scripts/d.jsx", "scripts/e.tsx"].forEach(touch);
    expect(hookOutput().split("\n").sort()).toEqual([
      "",
      "[scripts/c.js]",
      "[scripts/d.jsx]",
      "[scripts/e.tsx]",
      "[src/a.mts]",
      "[src/b.cts]",
      "[standards]",
    ]);
  });

  it("runs nothing when no source file changed", () => {
    newRepository();
    touch("docs/z.md");
    expect(hookOutput()).toBe("");
  });
});
