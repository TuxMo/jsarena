export type RepositoryFacts = {
  readonly trackedFiles: readonly string[];
  readonly ignoredKiroFiles: readonly string[];
  readonly contents: ReadonlyMap<string, string>;
  readonly scripts: Readonly<Record<string, string>>;
};

export type CheckResult = {
  readonly name: string;
  readonly passed: boolean;
  readonly detail: string;
};

export const REQUIRED_FILES: readonly string[] = [
  "README.md",
  "LICENSE",
  "NOTICE",
  "THIRD_PARTY_NOTICES.md",
  "AGENTS.md",
  "package.json",
  "pnpm-lock.yaml",
  "index.html",
  "src/main.tsx",
  "src/app/app.tsx",
  "docs/architecture.md",
  "docs/player-api.md",
  "docs/challenge-authoring.md",
  "docs/provenance.md",
  "docs/deployment.md",
  "docs/decisions.md",
  "docs/kiro-development-log.md",
];

const REQUIRED_ROUTES = ["learn", "battle"];
const REQUIRED_SCRIPTS = ["build", "typecheck", "lint", "test", "coverage", "e2e", "quality"];
const RELEASE_RECORD = "docs/release.md";
const RELEASE_FIELDS = ["Commit", "Engine version", "Deployment"];
const PLACEHOLDER = /REPLACE_ME|TODO-URL|example\.com\/your|youtu\.be\/xxxxx/;
const PATTERN_SOURCES = /^(scripts|specs)\//;
const APP_FILE = "src/app/app.tsx";
const ROUTES_FILE = "src/app/routes.ts";
const SECRET =
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}/;
const ENVIRONMENT_FILE = /(^|\/)\.env(\.[^/]+)?$/;
const ENVIRONMENT_EXAMPLE = /(^|\/)\.env\.example$/;

type Check = (facts: RepositoryFacts) => CheckResult;

const CHECKS: readonly Check[] = [
  kiroArtifacts,
  requiredFiles,
  routes,
  commands,
  placeholders,
  secrets,
  releaseRecord,
];

export function releaseChecks(facts: RepositoryFacts): CheckResult[] {
  return CHECKS.map((check) => check(facts));
}

function kiroArtifacts(facts: RepositoryFacts): CheckResult {
  if (facts.ignoredKiroFiles.length > 0) {
    return failed("kiro-artifacts", `Ignored by Git: ${facts.ignoredKiroFiles.join(", ")}`);
  }
  const hasSpecs = facts.trackedFiles.some((file) => file.startsWith(".kiro/specs/"));
  const hasSteering = facts.trackedFiles.some((file) => file.startsWith(".kiro/steering/"));
  return hasSpecs && hasSteering
    ? passed("kiro-artifacts", "Specs and steering are tracked")
    : failed("kiro-artifacts", "Track .kiro/specs and .kiro/steering in Git");
}

function requiredFiles(facts: RepositoryFacts): CheckResult {
  const missing = REQUIRED_FILES.filter((file) => !facts.trackedFiles.includes(file));
  return listed({ name: "required-files", ok: "All present", problem: "Missing" }, missing);
}

function routes(facts: RepositoryFacts): CheckResult {
  const app = facts.contents.get(APP_FILE) ?? "";
  const table = facts.contents.get(ROUTES_FILE) ?? "";
  const routed = (route: string) =>
    table.includes(`${route}: "/${route}"`) && app.includes(`ROUTES.${route}`);
  const missing = REQUIRED_ROUTES.filter((route) => !routed(route));
  return listed(
    { name: "routes", ok: "Learn and Battle routes exist", problem: "Missing route" },
    missing,
  );
}

function commands(facts: RepositoryFacts): CheckResult {
  const missing = REQUIRED_SCRIPTS.filter((script) => facts.scripts[script] === undefined);
  return listed(
    { name: "commands", ok: "Documented commands are defined", problem: "Missing scripts" },
    missing,
  );
}

function placeholders(facts: RepositoryFacts): CheckResult {
  const offending = filesMatching(facts, PLACEHOLDER).filter((file) => !PATTERN_SOURCES.test(file));
  return listed(
    { name: "placeholders", ok: "No placeholder URLs", problem: "Placeholder URLs in" },
    offending,
  );
}

function secrets(facts: RepositoryFacts): CheckResult {
  const environmentFiles = facts.trackedFiles.filter(
    (file) => ENVIRONMENT_FILE.test(file) && !ENVIRONMENT_EXAMPLE.test(file),
  );
  const offending = [...environmentFiles, ...filesMatching(facts, SECRET)];
  return offending.length === 0
    ? passed("secrets", "No tracked secrets found")
    : failed("secrets", offending.join(", "));
}

function releaseRecord(facts: RepositoryFacts): CheckResult {
  const record = facts.contents.get(RELEASE_RECORD) ?? "";
  const missing = RELEASE_FIELDS.filter(
    (field) => !new RegExp(`^${field}: \\S+`, "m").test(record),
  );
  const labels = {
    name: "release-record",
    ok: "Release identifiers recorded",
    problem: `${RELEASE_RECORD} needs`,
  };
  return listed(labels, missing);
}

type ListedLabels = { readonly name: string; readonly ok: string; readonly problem: string };

function listed(labels: ListedLabels, missing: readonly string[]): CheckResult {
  return missing.length === 0
    ? passed(labels.name, labels.ok)
    : failed(labels.name, `${labels.problem}: ${missing.join(", ")}`);
}

function filesMatching(facts: RepositoryFacts, pattern: RegExp): string[] {
  return [...facts.contents].filter(([, text]) => pattern.test(text)).map(([file]) => file);
}

function passed(name: string, detail: string): CheckResult {
  return { name, passed: true, detail };
}

function failed(name: string, detail: string): CheckResult {
  return { name, passed: false, detail };
}
