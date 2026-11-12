import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  REQUIRED_FILES,
  type RepositoryFacts,
  releaseChecks,
} from "../../../scripts/release/checks.ts";

const REAL_APP = readFileSync("src/app/app.tsx", "utf8");
const REAL_ROUTES = readFileSync("src/app/routes.ts", "utf8");
const RELEASE_RECORD = "Commit: 0123abc\nEngine version: 1\nDeployment: jsarena-production@42\n";

function facts(overrides: Partial<RepositoryFacts> = {}): RepositoryFacts {
  const tracked = [
    ...REQUIRED_FILES,
    ".kiro/specs/sandbox/requirements.md",
    ".kiro/steering/product.md",
    "docs/release.md",
  ];
  return {
    trackedFiles: tracked,
    ignoredKiroFiles: [],
    contents: new Map([
      ["src/app/app.tsx", REAL_APP],
      ["src/app/routes.ts", REAL_ROUTES],
      ["docs/release.md", RELEASE_RECORD],
      ["README.md", "Play at https://jsarena.com"],
    ]),
    scripts: {
      build: "vite build",
      typecheck: "tsc",
      lint: "biome ci",
      test: "vitest run",
      coverage: "vitest run --coverage",
      e2e: "playwright test",
      quality: "x",
    },
    ...overrides,
  };
}

function outcome(name: string, overrides: Partial<RepositoryFacts> = {}) {
  return releaseChecks(facts(overrides)).find((check) => check.name === name);
}

describe("releaseChecks on a ready repository", () => {
  it("passes every check", () => {
    expect(releaseChecks(facts()).filter((check) => !check.passed)).toEqual([]);
  });
});

describe("Kiro artifacts", () => {
  it("fails when no spec is tracked", () => {
    expect(outcome("kiro-artifacts", { trackedFiles: REQUIRED_FILES })).toMatchObject({
      passed: false,
    });
  });

  it("fails when any .kiro file is hidden by ignore rules", () => {
    expect(
      outcome("kiro-artifacts", { ignoredKiroFiles: [".kiro/specs/secret.md"] }),
    ).toMatchObject({
      passed: false,
      detail: "Ignored by Git: .kiro/specs/secret.md",
    });
  });
});

describe("required files", () => {
  it("names each missing file", () => {
    const tracked = facts().trackedFiles.filter(
      (file) => file !== "LICENSE" && file !== "docs/player-api.md",
    );
    expect(outcome("required-files", { trackedFiles: tracked })).toEqual({
      name: "required-files",
      passed: false,
      detail: "Missing: LICENSE, docs/player-api.md",
    });
  });
});

describe("routes", () => {
  it("passes on the real app and its route table", () => {
    expect(outcome("routes")).toMatchObject({ passed: true });
  });
  it("fails when the battle route is missing from the route table", () => {
    const routes = REAL_ROUTES.replace(/battle: "\/battle",/, "");
    const contents = new Map([...facts().contents, ["src/app/routes.ts", routes]]);
    expect(outcome("routes", { contents })).toMatchObject({
      passed: false,
      detail: "Missing route: battle",
    });
  });
  it("fails when the app does not route to the learn page", () => {
    const app = REAL_APP.replaceAll("ROUTES.learn", "ROUTES.home");
    const contents = new Map([...facts().contents, ["src/app/app.tsx", app]]);
    expect(outcome("routes", { contents })).toMatchObject({
      passed: false,
      detail: "Missing route: learn",
    });
  });
});
describe("commands", () => {
  it("fails when a documented command is not defined", () => {
    expect(outcome("commands", { scripts: { build: "vite build" } })).toMatchObject({
      passed: false,
    });
  });
});

describe("placeholders and secrets", () => {
  it("rejects placeholder submission URLs", () => {
    const contents = new Map([
      ...facts().contents,
      ["docs/submission.md", "Video: https://youtu.be/xxxxx"],
    ]);
    expect(
      outcome("placeholders", {
        contents,
        trackedFiles: [...facts().trackedFiles, "docs/submission.md"],
      }),
    ).toMatchObject({ passed: false, detail: "Placeholder URLs in: docs/submission.md" });
  });

  it("allows the ordinary word placeholder in real source and styles", () => {
    const real = ["src/core/ui/stage-placeholder.tsx", "src/app/styles.css", "src/core/ui/text.ts"];
    const contents = new Map([
      ...facts().contents,
      ...real.map((file) => [file, readFileSync(file, "utf8")] as const),
    ]);
    expect(outcome("placeholders", { contents })).toMatchObject({ passed: true });
  });
  it("does not scan the scripts and specs that define placeholder patterns", () => {
    const contents = new Map([
      ...facts().contents,
      ["scripts/release/checks.ts", readFileSync("scripts/release/checks.ts", "utf8")],
      ["specs/scripts/release/checks.spec.ts", "youtu.be/xxxxx"],
    ]);
    expect(outcome("placeholders", { contents })).toMatchObject({ passed: true });
  });
  it("rejects a tracked environment file", () => {
    expect(outcome("secrets", { trackedFiles: [...facts().trackedFiles, ".env"] })).toMatchObject({
      passed: false,
      detail: ".env",
    });
  });

  it("rejects text that looks like a private key or access token", () => {
    const contents = new Map([
      ...facts().contents,
      ["src/config.ts", `const token = '${["ghp", "a".repeat(36)].join("_")}';`],
    ]);
    expect(outcome("secrets", { contents })).toMatchObject({
      passed: false,
      detail: "src/config.ts",
    });
  });

  it("finds no secrets in this repository's own sources and specs", () => {
    const sources = ["src", "scripts", "specs"].flatMap((folder) =>
      readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name)),
    );
    const contents = new Map(sources.map((file) => [file, readFileSync(file, "utf8")]));
    expect(outcome("secrets", { contents })).toMatchObject({ passed: true });
  });

  it("allows the environment example", () => {
    expect(
      outcome("secrets", { trackedFiles: [...facts().trackedFiles, ".env.example"] }),
    ).toMatchObject({ passed: true });
  });
});

describe("release record", () => {
  it("fails until the commit, engine version, and deployment are recorded", () => {
    const contents = new Map([...facts().contents, ["docs/release.md", "Commit: 0123abc\n"]]);
    expect(outcome("release-record", { contents })).toEqual({
      name: "release-record",
      passed: false,
      detail: "docs/release.md needs: Engine version, Deployment",
    });
  });
});
