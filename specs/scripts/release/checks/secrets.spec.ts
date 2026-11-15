import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SecretsCheck } from "../../../../scripts/release/checks/secrets.ts";
import { RepositoryTexts } from "../../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../../scripts/release/facts/tracked-files.ts";

function outcome(paths: readonly string[], contents: ReadonlyMap<string, string> = new Map()) {
  const tracked = new TrackedFiles(paths, []);
  const texts = new RepositoryTexts(contents, {});
  return new SecretsCheck().result(tracked, texts);
}
describe("SecretsCheck", () => {
  it("rejects a tracked environment file", () => {
    const result = outcome(["README.md", ".env"]);
    expect([result.isPassed(), result.detail()]).toEqual([false, ".env"]);
  });
  it("rejects text that looks like a private key or access token", () => {
    const token = `const token = '${["ghp", "a".repeat(36)].join("_")}';`;
    const result = outcome([], new Map([["src/config.ts", token]]));
    expect([result.isPassed(), result.detail()]).toEqual([false, "src/config.ts"]);
  });
  it("rejects text that looks like a Google client secret", () => {
    const secret = `const secret = '${["GOCSPX", "a".repeat(28)].join("-")}';`;
    const result = outcome([], new Map([["src/config.ts", secret]]));
    expect([result.isPassed(), result.detail()]).toEqual([false, "src/config.ts"]);
  });

  it("finds no secrets in this repository's own sources and specs", () => {
    const sources = ["src", "scripts", "specs"].flatMap((folder) =>
      readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name)),
    );
    const contents = new Map(sources.map((file) => [file, readFileSync(file, "utf8")]));
    expect(outcome([], contents).isPassed()).toBe(true);
  });
  it("allows the environment example", () => {
    expect(outcome(["README.md", ".env.example"]).isPassed()).toBe(true);
  });
});
