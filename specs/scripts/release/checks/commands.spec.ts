import { describe, expect, it } from "vitest";
import { CommandsCheck } from "../../../../scripts/release/checks/commands.ts";
import { RepositoryTexts } from "../../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../../scripts/release/facts/tracked-files.ts";

function outcome(scripts: Readonly<Record<string, string>>) {
  const tracked = new TrackedFiles([], []);
  const texts = new RepositoryTexts(new Map(), scripts);
  return new CommandsCheck().result(tracked, texts);
}
describe("CommandsCheck", () => {
  it("passes when every documented command is defined", () => {
    const scripts = {
      build: "vite build",
      typecheck: "tsc",
      lint: "biome ci",
      test: "vitest run",
      coverage: "vitest run --coverage",
      e2e: "playwright test",
      quality: "x",
    };
    expect(outcome(scripts).isPassed()).toBe(true);
  });
  it("fails when a documented command is not defined", () => {
    expect(outcome({ build: "vite build" }).isPassed()).toBe(false);
  });
});
