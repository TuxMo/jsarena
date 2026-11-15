import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PlaceholdersCheck } from "../../../../scripts/release/checks/placeholders.ts";
import { RepositoryTexts } from "../../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../../scripts/release/facts/tracked-files.ts";

function outcome(files: readonly (readonly [string, string])[]) {
  const tracked = new TrackedFiles([], []);
  const texts = new RepositoryTexts(new Map(files), {});
  return new PlaceholdersCheck().result(tracked, texts);
}
describe("PlaceholdersCheck", () => {
  it("rejects placeholder submission URLs", () => {
    const result = outcome([["docs/submission.md", "Video: https://youtu.be/xxxxx"]]);
    expect([result.isPassed(), result.detail()]).toEqual([
      false,
      "Placeholder URLs in: docs/submission.md",
    ]);
  });
  it("allows the ordinary word placeholder in real source and styles", () => {
    const real = [
      "src/core/ui/stage-placeholder.tsx",
      "src/app/styles.css",
      "src/core/ui/text/template.ts",
    ];
    const result = outcome(real.map((file) => [file, readFileSync(file, "utf8")] as const));
    expect(result.isPassed()).toBe(true);
  });
  it("does not scan the scripts and specs that define placeholder patterns", () => {
    const result = outcome([
      [
        "scripts/release/checks/placeholders.ts",
        readFileSync("scripts/release/checks/placeholders.ts", "utf8"),
      ],
      ["specs/scripts/release/checks/placeholders.spec.ts", "youtu.be/xxxxx"],
    ]);
    expect(result.isPassed()).toBe(true);
  });
});
