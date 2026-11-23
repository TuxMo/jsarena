import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const WORKFLOWS = ".github/workflows";
const PINNED_ACTION = /^[\w.-]+\/[\w./-]+@[0-9a-f]{40}\s+#\s+v\d+\.\d+\.\d+\s*$/;
const BUILT_IN_COMMANDS = new Set(["install", "audit", "exec", "run"]);
const FORBIDDEN_COMMANDS = /\b(pnpm\s+dlx|npx|curl|wget)\b/;
const NEVER_IN_A_PIPELINE = /cloudflare|wrangler|aws-actions|\bdeploy/i;
const SCRIPTS_THAT_WRITE_FILES = new Set(["format", "quality"]);

type Workflow = { readonly file: string; readonly text: string };

function withoutComments(text: string): string {
  return text
    .split("\n")
    .filter((line) => !line.trim().startsWith("#"))
    .join("\n");
}

function workflows(): Workflow[] {
  return readdirSync(WORKFLOWS)
    .filter((file) => file.endsWith(".yml"))
    .map((file) => ({ file, text: readFileSync(join(WORKFLOWS, file), "utf8") }));
}

function workflow(file: string): Workflow {
  return workflows().find((candidate) => candidate.file === file) as Workflow;
}

function scripts(): Record<string, string> {
  return (JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> })
    .scripts;
}

function commandsIn({ text }: Workflow): string[] {
  const lines = withoutComments(text).split("\n");
  return lines.flatMap((line, index) => {
    const found = /^(\s*)(?:- )?run:\s*(.*)$/.exec(line);
    if (found === null) {
      return [];
    }
    const [, indent = "", value = ""] = found;
    if (!/^[|>]/.test(value)) {
      return [value.trim()];
    }
    const block = lines.slice(index + 1);
    const end = block.findIndex((next) => next.trim() !== "" && !next.startsWith(`${indent}  `));
    return (end === -1 ? block : block.slice(0, end)).map((next) => next.trim()).filter(Boolean);
  });
}

function jobsOf({ text }: Workflow): string[] {
  const afterJobs = withoutComments(text).split(/^jobs:\s*$/m)[1] ?? "";
  return afterJobs.split(/^ {2}[\w-]+:\s*$/m).slice(1);
}

function pnpmScriptsRun(subject: Workflow): string[] {
  return commandsIn(subject)
    .filter((command) => /^pnpm\s/.test(command))
    .map((command) => command.split(/\s+/).slice(1))
    .flatMap(([first = "", second = ""]) =>
      first === "run" ? [second] : BUILT_IN_COMMANDS.has(first) ? [] : [first],
    );
}

describe("the pipeline files", () => {
  it("includes a continuous integration, a security, and a release workflow", () => {
    expect(workflows().map(({ file }) => file)).toEqual(["ci.yml", "release.yml", "security.yml"]);
  });

  it("pins every third-party action to a full commit SHA with a version comment", () => {
    const unpinned = workflows().flatMap(({ file, text }) =>
      text
        .split("\n")
        .filter((line) => /^\s*(?:- )?uses:/.test(line))
        .map((line) => line.replace(/^\s*(?:- )?uses:\s*/, ""))
        .filter((reference) => !reference.startsWith("./") && !PINNED_ACTION.test(reference))
        .map((reference) => `${file}: ${reference}`),
    );
    expect(unpinned).toEqual([]);
  });

  it("declares read-only permissions for the whole workflow", () => {
    const missing = workflows()
      .filter(({ text }) => !/^permissions:\s*\n\s+contents:\s*read\s*$/m.test(text))
      .map(({ file }) => file);
    expect(missing).toEqual([]);
  });

  it("grants write access only to comment on pull requests", () => {
    const writes = workflows().flatMap(({ file, text }) =>
      withoutComments(text)
        .split("\n")
        .filter((line) => /:\s*write\b/.test(line))
        .map((line) => `${file}: ${line.split("#")[0]?.trim()}`),
    );
    expect(writes).toEqual(["ci.yml: pull-requests: write", "release.yml: pull-requests: write"]);
  });

  it("explains every write permission in a comment on the same line", () => {
    const unexplained = workflows().flatMap(({ file, text }) =>
      text
        .split("\n")
        .filter((line) => /^\s+[\w-]+:\s*write\b/.test(line) && !/#\s*\S/.test(line))
        .map((line) => `${file}: ${line.trim()}`),
    );
    expect(unexplained).toEqual([]);
  });

  it("lets a workflow that reuses another one grant at least what the reused jobs ask for", () => {
    const asked = (file: string) =>
      new Set(
        withoutComments(workflow(file).text)
          .split("\n")
          .filter((line) => /^\s+[\w-]+:\s*write\b/.test(line))
          .map((line) => line.split("#")[0]?.trim()),
      );
    const missing = [...asked("ci.yml")].filter(
      (permission) => !asked("release.yml").has(permission),
    );
    expect(missing).toEqual([]);
  });

  it("gives every job a timeout, so a hung browser cannot run for hours", () => {
    const untimed = workflows().flatMap((subject) =>
      jobsOf(subject)
        .filter((job) => !/timeout-minutes:\s*\d+/.test(job) && !/uses:\s*\.\//.test(job))
        .map(() => subject.file),
    );
    expect(untimed).toEqual([]);
  });

  it("takes the Node.js version from .nvmrc and never from a copy of it", () => {
    const wrong = workflows()
      .filter(({ text }) => text.includes("setup-node"))
      .filter(
        ({ text }) => !text.includes("node-version-file: .nvmrc") || /node-version:/.test(text),
      )
      .map(({ file }) => file);
    expect(wrong).toEqual([]);
  });

  it("installs only what the lockfile pins", () => {
    const loose = workflows()
      .filter((subject) => commandsIn(subject).some((command) => /^pnpm\s/.test(command)))
      .filter((subject) => !commandsIn(subject).includes("pnpm install --frozen-lockfile"))
      .map(({ file }) => file);
    expect(loose).toEqual([]);
  });

  it("runs only package scripts that exist", () => {
    const missing = workflows().flatMap((subject) =>
      pnpmScriptsRun(subject)
        .filter((script) => scripts()[script] === undefined)
        .map((script) => `${subject.file}: ${script}`),
    );
    expect(missing).toEqual([]);
  });

  it("runs the standards checker in the quality script after lint and before coverage", () => {
    const steps = (scripts().quality ?? "").split(" && ");
    expect(steps.slice(steps.indexOf("pnpm lint"), steps.indexOf("pnpm coverage"))).toEqual([
      "pnpm lint",
      "pnpm standards",
    ]);
  });
  it("never runs a script that rewrites files, because a pipeline must fail on drift, not fix it", () => {
    const writing = workflows().flatMap((subject) =>
      pnpmScriptsRun(subject)
        .filter((script) => SCRIPTS_THAT_WRITE_FILES.has(script))
        .map((script) => `${subject.file}: ${script}`),
    );
    expect(writing).toEqual([]);
  });

  it("downloads and runs nothing that is not pinned by the lockfile or by SHA", () => {
    const risky = workflows().flatMap((subject) =>
      commandsIn(subject)
        .filter((command) => FORBIDDEN_COMMANDS.test(command))
        .map((command) => `${subject.file}: ${command}`),
    );
    expect(risky).toEqual([]);
  });

  it("uses no repository secrets, no deploy step, and no trigger that runs forks with write access", () => {
    const offending = workflows().flatMap(({ file, text }) => {
      const code = withoutComments(text);
      const problems = [
        /\bsecrets\./.test(code) && "secrets",
        NEVER_IN_A_PIPELINE.test(code) && "deploy",
        /pull_request_target/.test(code) && "pull_request_target",
      ];
      return problems.filter(Boolean).map((problem) => `${file}: ${problem}`);
    });
    expect(offending).toEqual([]);
  });
});

describe("the continuous integration workflow", () => {
  const ci = () => workflow("ci.yml");

  it("runs on pushes to main, on pull requests, and when another workflow calls it", () => {
    const triggers = withoutComments(ci().text).split(/^jobs:/m)[0] ?? "";
    expect(
      [/push:/, /branches:\s*\[\s*main\s*\]/, /pull_request:/, /workflow_call:/].map((p) =>
        p.test(triggers),
      ),
    ).toEqual([true, true, true, true]);
  });

  it("stops an outdated run when a newer commit arrives on the same branch", () => {
    expect(ci().text).toMatch(/concurrency:[\s\S]*cancel-in-progress/);
  });

  it("checks formatting and lint, types, coverage, the production build, and the journeys", () => {
    expect(new Set(pnpmScriptsRun(ci()))).toEqual(
      new Set([
        "lint",
        "typecheck",
        "standards",
        "coverage",
        "coverage:report",
        "build",
        "size:report",
        "e2e",
        "visual",
        "check:release",
      ]),
    );
  });

  it("lets one final job stand for all the others in branch protection", () => {
    expect(ci().text).toMatch(/^ {2}ci-passed:/m);
  });

  it("runs visual regression as a separate required job", () => {
    expect(ci().text).toMatch(/^ {2}visual:/m);
    expect(ci().text).toMatch(/needs: \[static, specs, build, journeys, visual\]/);
  });

  it("writes the coverage summary into the run's job summary", () => {
    expect(ci().text).toMatch(/pnpm coverage:report/);
    expect(ci().text).toMatch(/cat coverage\/summary\.md >> "\$GITHUB_STEP_SUMMARY"/);
  });

  it("uploads the single-page coverage report unzipped, so it opens in the browser", () => {
    expect(ci().text).toMatch(/path: coverage\/report\.html\s*\n\s*archive: false/);
  });

  it("reports back on the pull request, only for branches of this repository", () => {
    const comment = jobsOf(ci()).find((job) => /pull-requests:\s*write/.test(job)) ?? "";
    expect([
      /github\.event_name == 'pull_request'/.test(comment),
      /github\.event\.pull_request\.head\.repo\.full_name == github\.repository/.test(comment),
      /needs:/.test(comment),
    ]).toEqual([true, true, true]);
  });

  it("updates one comment instead of adding a new one for every push", () => {
    expect(ci().text).toMatch(/<!-- jsarena-ci-report -->/);
    expect(ci().text).toMatch(/updateComment/);
  });

  it("reaches shell scripts only through environment variables, never by pasting expressions in", () => {
    const pasted = workflows().flatMap((subject) =>
      commandsIn(subject)
        .filter((command) => /\$\{\{/.test(command))
        .map((command) => `${subject.file}: ${command}`),
    );
    expect(pasted).toEqual([]);
  });

  it("does not comment on pull requests from Dependabot, whose token can only read", () => {
    const comment = jobsOf(ci()).find((job) => /pull-requests:\s*write/.test(job)) ?? "";
    expect(comment).toMatch(/github\.actor != 'dependabot\[bot\]'/);
  });

  it("restores no package cache for a release candidate", () => {
    expect([
      /fresh:\s*true/.test(workflow("release.yml").text),
      /cache:\s*\$\{\{\s*!inputs\.fresh && 'pnpm' \|\| ''\s*\}\}/.test(ci().text),
      /^\s+cache:\s*pnpm\s*$/m.test(workflow("release.yml").text),
      /package-manager-cache:\s*false/.test(workflow("release.yml").text),
    ]).toEqual([true, true, false, true]);
  });

  it("never puts text controlled by a pull request author into a script", () => {
    const untrusted =
      /github\.(?:event\.pull_request\.(?:title|body|head\.ref|head\.label)|head_ref)/;
    expect(untrusted.test(withoutComments(ci().text))).toBe(false);
  });

  it("fails the build when the landing page is over budget, and says how it compares with the base", () => {
    expect(ci().text).toMatch(/pnpm size:report dist base\/dist/);
    expect(ci().text).toMatch(/pnpm size:report dist\s*\n/);
    expect(ci().text).toMatch(/ref: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
  });

  it("never lets a problem building the base branch fail the pull request itself", () => {
    expect(ci().text).toMatch(/Build the base branch[\s\S]*?continue-on-error: true/);
  });

  it("shows the bundle size in the run summary and keeps the report for the comment", () => {
    expect(ci().text).toMatch(/cat size-report\.md >> "\$GITHUB_STEP_SUMMARY"/);
    expect(ci().text).toMatch(/name: size-report\s*\n\s*path: size-report\.md/);
  });

  it("puts the bundle size in the pull request comment", () => {
    const comment = jobsOf(ci()).find((job) => /pull-requests:\s*write/.test(job)) ?? "";
    expect(comment).toMatch(/name: size-report/);
  });

  it("keeps the failure evidence: coverage, test results, and traces", () => {
    const uploads = (ci().text.match(/upload-artifact@/g) ?? []).length;
    expect(uploads).toBeGreaterThanOrEqual(3);
  });
});

describe("the security workflow", () => {
  const security = () => workflow("security.yml");

  it("audits the packages that ship to players for known vulnerabilities", () => {
    expect(security().text).toMatch(/pnpm audit --prod --audit-level=high/);
  });

  it("audits on a schedule as well as on changes, because new advisories appear without a commit", () => {
    expect([/schedule:/.test(security().text), /push:/.test(security().text)]).toEqual([
      true,
      true,
    ]);
  });
});

describe("third-party services", () => {
  const OWNED_BY_GITHUB = /^actions\//;
  const PERMITTED_OUTSIDE_ACTION = "pnpm/action-setup";
  const usedActions = () =>
    workflows().flatMap(({ text }) =>
      text
        .split("\n")
        .filter((line) => /^\s*(?:- )?uses:/.test(line))
        .map((line) => line.replace(/^\s*(?:- )?uses:\s*/, "").split("@")[0] as string)
        .filter((reference) => !reference.startsWith("./")),
    );

  it("limits the pipeline to GitHub's own actions plus the one that installs pnpm", () => {
    const others = usedActions().filter(
      (reference) => !OWNED_BY_GITHUB.test(reference) && reference !== PERMITTED_OUTSIDE_ACTION,
    );
    expect(others).toEqual([]);
  });

  it("does not use code scanning or dependency review, which need a paid add-on while the repository is private", () => {
    const scanning = usedActions().filter((reference) =>
      /codeql|dependency-review|snyk|sonar|codecov|coveralls/i.test(reference),
    );
    expect(scanning).toEqual([]);
  });

  it("does not load any image or script from another site in the README", () => {
    const readme = readFileSync("README.md", "utf8");
    const external = [...readme.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)]+)\)/g)]
      .map(([, address]) => address as string)
      .filter((address) => !address.startsWith("https://github.com/"));
    expect(external).toEqual([]);
  });
});

describe("the release workflow", () => {
  const release = () => workflow("release.yml");

  it("runs for tags and by hand, reuses the full gate, and then checks release readiness", () => {
    expect([
      /tags:/.test(release().text),
      /workflow_dispatch:/.test(release().text),
      /uses:\s*\.\/\.github\/workflows\/ci\.yml/.test(release().text),
      pnpmScriptsRun(release()).includes("check:release"),
    ]).toEqual([true, true, true, true]);
  });
});

describe("the dependency update policy", () => {
  const dependabot = () => readFileSync(".github/dependabot.yml", "utf8");

  it("watches both the packages and the actions, weekly, with a cooldown for fresh releases", () => {
    expect([
      /package-ecosystem:\s*"npm"/.test(dependabot()),
      /package-ecosystem:\s*"github-actions"/.test(dependabot()),
      /interval:\s*"weekly"/.test(dependabot()),
      /cooldown:/.test(dependabot()),
    ]).toEqual([true, true, true, true]);
  });

  it("writes commit messages in the conventional style", () => {
    expect(dependabot()).toMatch(/prefix:\s*"chore"/);
  });
});
